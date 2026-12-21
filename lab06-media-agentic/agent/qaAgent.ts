import { z } from 'zod';
import {
  auditWcagButtons,
  scanEnvLeaks,
  type LeakFinding,
} from '../packages/mcp-audit-server/src/scanner';

export type ApprovalPolicy = 'auto' | 'user-approval';

export interface StopConditionContext {
  stepCount: number;
}

export type StopCondition = (ctx: StopConditionContext) => boolean;

/**
 * Step-count guard for ToolLoopAgent (replaces deprecated maxSteps).
 */
export function isStepCount(limit: number): StopCondition {
  if (!Number.isInteger(limit) || limit <= 0) {
    throw new RangeError('Step limit must be a positive integer.');
  }
  return ({ stepCount }) => stepCount >= limit;
}

export interface TypedTool<TInput, TOutput> {
  name: string;
  description: string;
  inputSchema: z.ZodType<TInput>;
  execute: (input: TInput) => Promise<TOutput>;
}

const DirInputSchema = z.object({
  dir: z.string().min(1),
});

const ApplyPatchInputSchema = z.object({
  filePath: z.string().min(1),
  summary: z.string().min(1),
  diffPreview: z.string().min(1),
  approved: z.boolean().default(false),
});

export type DirInput = z.infer<typeof DirInputSchema>;
export type ApplyPatchInput = z.infer<typeof ApplyPatchInputSchema>;

export interface EnvLeaksResult {
  clean: boolean;
  findingCount: number;
  findings: LeakFinding[];
}

export interface WcagAuditResult {
  compliant: boolean;
  violationCount: number;
  violations: LeakFinding[];
}

export interface ApplyPatchResult {
  status: 'pending-user-approval' | 'approved-proposal';
  filePath: string;
  summary: string;
  diffPreview: string;
  written: false;
}

export const checkEnvLeaksTool: TypedTool<DirInput, EnvLeaksResult> = {
  name: 'check_env_leaks',
  description: 'Runs MCP audit scanner to detect leaked secrets or forbidden legacy patterns.',
  inputSchema: DirInputSchema,
  async execute(input) {
    const parsed = DirInputSchema.parse(input);
    const findings = await scanEnvLeaks(parsed.dir);
    return {
      clean: findings.length === 0,
      findingCount: findings.length,
      findings,
    };
  },
};

export const auditWcagButtonsTool: TypedTool<DirInput, WcagAuditResult> = {
  name: 'audit_wcag_buttons',
  description: 'Runs MCP audit scanner to verify semantic <button> usage for interactive controls.',
  inputSchema: DirInputSchema,
  async execute(input) {
    const parsed = DirInputSchema.parse(input);
    const violations = await auditWcagButtons(parsed.dir);
    return {
      compliant: violations.length === 0,
      violationCount: violations.length,
      violations,
    };
  },
};

export const applyPatchTool: TypedTool<ApplyPatchInput, ApplyPatchResult> = {
  name: 'applyPatch',
  description: 'Proposes a code patch. Never writes files without explicit user approval.',
  inputSchema: ApplyPatchInputSchema,
  async execute(input) {
    const parsed = ApplyPatchInputSchema.parse(input);
    return {
      status: parsed.approved ? 'approved-proposal' : 'pending-user-approval',
      filePath: parsed.filePath,
      summary: parsed.summary,
      diffPreview: parsed.diffPreview,
      written: false,
    };
  },
};

export interface ToolLoopAgentConfig {
  name: string;
  stopWhen: StopCondition;
  toolApproval: Record<string, ApprovalPolicy>;
  tools: {
    check_env_leaks: TypedTool<DirInput, EnvLeaksResult>;
    audit_wcag_buttons: TypedTool<DirInput, WcagAuditResult>;
    applyPatch: TypedTool<ApplyPatchInput, ApplyPatchResult>;
  };
}

export interface AgentActionStep {
  tool: keyof ToolLoopAgentConfig['tools'];
  input: unknown;
}

export interface AgentStepOutcome {
  step: number;
  tool: keyof ToolLoopAgentConfig['tools'];
  blockedByApproval: boolean;
  result: unknown;
}

export interface AgentRunSummary {
  stepsExecuted: number;
  stoppedByBound: boolean;
  outcomes: AgentStepOutcome[];
}

/**
 * Bounded ToolLoopAgent that enforces stopWhen and user-approval gates.
 */
export class ToolLoopAgent {
  readonly config: ToolLoopAgentConfig;

  constructor(config: ToolLoopAgentConfig) {
    this.config = config;
  }

  async invokeTool(
    toolName: keyof ToolLoopAgentConfig['tools'],
    rawInput: unknown,
    userApproved = false,
  ): Promise<{ blockedByApproval: boolean; result: unknown }> {
    const approvalPolicy = this.config.toolApproval[toolName];
    if (approvalPolicy === 'user-approval' && !userApproved) {
      const parsed = ApplyPatchInputSchema.parse(rawInput);
      const pending = await this.config.tools.applyPatch.execute({
        ...parsed,
        approved: false,
      });
      return { blockedByApproval: true, result: pending };
    }

    switch (toolName) {
      case 'check_env_leaks': {
        const parsed = DirInputSchema.parse(rawInput);
        return {
          blockedByApproval: false,
          result: await this.config.tools.check_env_leaks.execute(parsed),
        };
      }
      case 'audit_wcag_buttons': {
        const parsed = DirInputSchema.parse(rawInput);
        return {
          blockedByApproval: false,
          result: await this.config.tools.audit_wcag_buttons.execute(parsed),
        };
      }
      case 'applyPatch': {
        const parsed = ApplyPatchInputSchema.parse(rawInput);
        return {
          blockedByApproval: false,
          result: await this.config.tools.applyPatch.execute({
            ...parsed,
            approved: userApproved,
          }),
        };
      }
    }
  }

  async run(
    plannedSteps: AgentActionStep[],
    options: { approveTools?: boolean } = {},
  ): Promise<AgentRunSummary> {
    const outcomes: AgentStepOutcome[] = [];
    let stepCount = 0;
    let stoppedByBound = false;

    for (const action of plannedSteps) {
      if (this.config.stopWhen({ stepCount })) {
        stoppedByBound = true;
        break;
      }

      stepCount += 1;
      const outcome = await this.invokeTool(
        action.tool,
        action.input,
        Boolean(options.approveTools),
      );
      outcomes.push({
        step: stepCount,
        tool: action.tool,
        blockedByApproval: outcome.blockedByApproval,
        result: outcome.result,
      });
    }

    return {
      stepsExecuted: stepCount,
      stoppedByBound,
      outcomes,
    };
  }
}

export const qaAgent = new ToolLoopAgent({
  name: 's3t-lab6-qa-agent',
  stopWhen: isStepCount(20),
  toolApproval: {
    applyPatch: 'user-approval',
  },
  tools: {
    check_env_leaks: checkEnvLeaksTool,
    audit_wcag_buttons: auditWcagButtonsTool,
    applyPatch: applyPatchTool,
  },
});
