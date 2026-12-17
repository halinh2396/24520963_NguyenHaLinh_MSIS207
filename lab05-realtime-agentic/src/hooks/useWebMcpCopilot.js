import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppState } from '../context/appContexts';

/**
 * Homework 2: 3 Typed WebMCP Tools (Imperative API).
 * - queryEvidenceTelemetry (readOnlyHint: true)
 * - compareBanTimeline (readOnlyHint: true)
 * - draftCommunityAppeal (readOnlyHint: false, strict validation + HITL consent gate)
 */
export function useWebMcpCopilot() {
  const { evidenceList } = useAppState();
  const dispatch = useAppDispatch();
  const evidenceRef = useRef(evidenceList);

  useEffect(() => {
    evidenceRef.current = evidenceList;
  }, [evidenceList]);

  useEffect(() => {
    if (!('modelContext' in navigator)) return undefined;

    navigator.modelContext.registerTool({
      name: 'queryEvidenceTelemetry',
      description: 'Inspects fps stability, vertical weapon recoil angle & desync telemetry metrics',
      parameters: {
        type: 'object',
        properties: { reelId: { type: 'string' } },
      },
      readOnlyHint: true,
      execute: async ({ reelId } = {}) => {
        const target =
          evidenceRef.current.find((r) => r._id === reelId) || evidenceRef.current[0];
        if (!target) throw new Error('No evidence reel found');

        const result = {
          reelId: target._id,
          player: target.player,
          fps: target.fps,
          verticalRecoilDeg: target.verticalRecoilDeg,
          syncOffsetMs: target.syncOffsetMs,
          status: target.fps >= 59.4 ? 'NOMINAL' : target.fps >= 55 ? 'MARGINAL' : 'DESYNC',
        };
        dispatch({
          type: 'ADD_MCP_LOG',
          payload: {
            id: `log-${Date.now()}-q`,
            tool: 'queryEvidenceTelemetry',
            readOnly: true,
            status: 'EXECUTED',
            detail: `${target.player}: ${target.fps}fps / ${target.verticalRecoilDeg}°`,
            timestamp: new Date().toISOString(),
          },
        });
        return result;
      },
    });

    navigator.modelContext.registerTool({
      name: 'compareBanTimeline',
      description: 'Compares official server ban log timestamps against 60fps handcam POV proof',
      parameters: {
        type: 'object',
        properties: { reelId: { type: 'string' } },
      },
      readOnlyHint: true,
      execute: async ({ reelId } = {}) => {
        const target =
          evidenceRef.current.find((r) => r._id === reelId) || evidenceRef.current[0];
        if (!target) throw new Error('No evidence reel found');

        const result = {
          reelId: target._id,
          player: target.player,
          kraftonBanTimestamp: '2026-09-23T14:10:00Z',
          handcamStartTimestamp: target.date,
          syncOffsetMs: target.syncOffsetMs,
          verdict:
            target.syncOffsetMs <= 5
              ? 'CONSISTENT_HUMAN_INPUT'
              : 'REQUIRES_MANUAL_SYNC_REVIEW',
        };
        dispatch({
          type: 'ADD_MCP_LOG',
          payload: {
            id: `log-${Date.now()}-c`,
            tool: 'compareBanTimeline',
            readOnly: true,
            status: 'EXECUTED',
            detail: `${target.player} timeline verdict: ${result.verdict}`,
            timestamp: new Date().toISOString(),
          },
        });
        return result;
      },
    });

    navigator.modelContext.registerTool({
      name: 'draftCommunityAppeal',
      description: 'Mutating tool that drafts and stages a verified community appeal payload',
      parameters: {
        type: 'object',
        required: ['reelId', 'verifiedSummary'],
        properties: {
          reelId: { type: 'string' },
          verifiedSummary: { type: 'string' },
        },
      },
      readOnlyHint: false,
      execute: async (params, client) => {
        const reelId = String(params?.reelId || '').trim();
        const verifiedSummary = String(params?.verifiedSummary || '').trim();
        if (!reelId || verifiedSummary.length < 10) {
          throw new Error('Validation failed: reelId and verifiedSummary (>= 10 chars) required');
        }

        // Strict Human-in-the-Loop Consent Gate
        const confirmed = await client.requestUserInteraction({
          type: 'confirm',
          toolName: 'draftCommunityAppeal',
          reason: `Approve staging community appeal for reel ${reelId.slice(-6)}: "${verifiedSummary}"`,
        });

        if (!confirmed) {
          dispatch({
            type: 'ADD_MCP_LOG',
            payload: {
              id: `log-${Date.now()}-d`,
              tool: 'draftCommunityAppeal',
              readOnly: false,
              status: 'DENIED_BY_USER',
              detail: `User rejected staging appeal for ${reelId.slice(-6)}`,
              timestamp: new Date().toISOString(),
            },
          });
          throw new Error('Appeal staging canceled by user');
        }

        const staged = {
          appealId: `appeal-${Date.now()}`,
          reelId,
          verifiedSummary,
          preparedBy: 'Nguyễn Hà Linh (24520963)',
          status: 'STAGED_WITH_HUMAN_CONSENT',
          createdAt: new Date().toISOString(),
        };

        dispatch({
          type: 'ADD_MCP_LOG',
          payload: {
            id: `log-${Date.now()}-d`,
            tool: 'draftCommunityAppeal',
            readOnly: false,
            status: 'APPROVED_AND_STAGED',
            detail: `Staged appeal ${staged.appealId} for ${reelId.slice(-6)}`,
            timestamp: new Date().toISOString(),
          },
        });
        return staged;
      },
    });

    return () => {
      navigator.modelContext.unregisterTool('queryEvidenceTelemetry');
      navigator.modelContext.unregisterTool('compareBanTimeline');
      navigator.modelContext.unregisterTool('draftCommunityAppeal');
    };
  }, [dispatch]);
}
