import { useEffect } from 'react';
import { useAppDispatch } from '../context/appContexts';

/**
 * Exercise 3.2: Human-in-the-Loop Consent Gate on Mutating WebMCP Tool.
 * Registers `sendSupportMessage` (`readOnlyHint: false`) and strictly enforces
 * `await client.requestUserInteraction()` before executing any network mutation.
 */
export function useWebMcpChatTools(onSendMessage) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!('modelContext' in navigator)) return undefined;

    navigator.modelContext.registerTool({
      name: 'sendSupportMessage',
      description: 'Post a verified telemetry appeal message to a public chat room',
      parameters: {
        type: 'object',
        required: ['roomId', 'messageContent'],
        properties: {
          roomId: { type: 'string', enum: ['appeal-hub', 'hen-ho'] },
          messageContent: { type: 'string' },
          authorTag: { type: 'string' },
        },
      },
      readOnlyHint: false,
      execute: async (params, client) => {
        const roomId = params?.roomId || 'appeal-hub';
        const messageContent = String(params?.messageContent || '').trim();
        if (!messageContent) {
          throw new Error('messageContent is required');
        }

        // Mandatory Human-in-the-Loop Consent Gate
        const confirmed = await client.requestUserInteraction({
          type: 'confirm',
          reason: `Confirm posting public appeal to room "${roomId}": "${messageContent}"`,
          toolName: 'sendSupportMessage',
          params: { roomId, messageContent },
        });

        if (!confirmed) {
          dispatch({
            type: 'ADD_MCP_LOG',
            payload: {
              id: `log-${Date.now()}`,
              tool: 'sendSupportMessage',
              readOnly: false,
              status: 'DENIED_BY_USER',
              detail: `User rejected posting to ${roomId}`,
              timestamp: new Date().toISOString(),
            },
          });
          throw new Error('Action canceled by user');
        }

        const result = await onSendMessage(roomId, messageContent);
        dispatch({
          type: 'ADD_MCP_LOG',
          payload: {
            id: `log-${Date.now()}`,
            tool: 'sendSupportMessage',
            readOnly: false,
            status: 'APPROVED_AND_SENT',
            detail: `Posted to ${roomId}: "${messageContent.slice(0, 48)}"`,
            timestamp: new Date().toISOString(),
          },
        });
        return result;
      },
    });

    return () => {
      navigator.modelContext.unregisterTool('sendSupportMessage');
    };
  }, [dispatch, onSendMessage]);
}
