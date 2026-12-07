/**
 * W3C WebMCP 2026 Runtime Polyfill & Inspector Bridge.
 * If the browser does not yet expose navigator.modelContext natively,
 * installs a compliant shim so registerTool, unregisterTool, and
 * requestUserInteraction() work interactively in the UI.
 */
const registeredTools = new Map();
let interactionHandler = null;

export function setWebMcpInteractionHandler(fn) {
  interactionHandler = fn;
}

export function ensureWebMcpPolyfill() {
  if (typeof navigator === 'undefined') return;
  if ('modelContext' in navigator) return;

  navigator.modelContext = {
    registerTool(toolDef) {
      if (!toolDef?.name) {
        throw new Error('WebMCP tool requires a name');
      }
      registeredTools.set(toolDef.name, toolDef);
    },
    unregisterTool(name) {
      registeredTools.delete(name);
    },
    async requestUserInteraction(options) {
      if (interactionHandler) {
        return interactionHandler(options);
      }
      return window.confirm(options?.prompt || options?.reason || 'Confirm AI agent action?');
    },
    getRegisteredTools() {
      return Array.from(registeredTools.values());
    },
    async invokeTool(name, params = {}) {
      const tool = registeredTools.get(name);
      if (!tool) {
        throw new Error(`WebMCP tool "${name}" is not registered`);
      }
      const client = {
        requestUserInteraction: (opts) => navigator.modelContext.requestUserInteraction(opts),
      };
      return tool.execute(params, client);
    },
  };
}
