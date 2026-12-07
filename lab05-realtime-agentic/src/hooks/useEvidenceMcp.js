import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppState } from '../context/appContexts';

/**
 * Exercise 3.1: Exposing React Read-Only Tool via W3C WebMCP navigator.modelContext.
 * Registers `searchEvidenceClips` with `readOnlyHint: true` and tears down
 * via unregisterTool() on unmount.
 */
export function useEvidenceMcp() {
  const { evidenceList } = useAppState();
  const dispatch = useAppDispatch();
  const evidenceRef = useRef(evidenceList);

  useEffect(() => {
    evidenceRef.current = evidenceList;
  }, [evidenceList]);

  useEffect(() => {
    if (!('modelContext' in navigator)) return undefined;

    navigator.modelContext.registerTool({
      name: 'searchEvidenceClips',
      description: 'Query 60fps FPS telemetry and handcam clips by player (Himass or TanVuu)',
      parameters: {
        type: 'object',
        properties: {
          player: { type: 'string', description: 'Player tag: Himass or TanVuu' },
        },
      },
      readOnlyHint: true,
      execute: async ({ player = '' } = {}) => {
        const q = String(player).trim().toLowerCase();
        const matches = evidenceRef.current.filter(
          (clip) => !q || clip.player.toLowerCase().includes(q)
        );
        dispatch({
          type: 'ADD_MCP_LOG',
          payload: {
            id: `log-${Date.now()}`,
            tool: 'searchEvidenceClips',
            readOnly: true,
            status: 'EXECUTED',
            detail: `Matched ${matches.length} clips for "${player || 'ALL'}"`,
            timestamp: new Date().toISOString(),
          },
        });
        return matches.map(({ _id, title, player: p, fps, verticalRecoilDeg, endorsements }) => ({
          _id,
          title,
          player: p,
          fps,
          verticalRecoilDeg,
          endorsements,
        }));
      },
    });

    return () => {
      navigator.modelContext.unregisterTool('searchEvidenceClips');
    };
  }, [dispatch]);
}
