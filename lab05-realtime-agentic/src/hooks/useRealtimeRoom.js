import { useEffect } from 'react';
import Pusher from 'pusher-js';
import { useAppDispatch } from '../context/appContexts';

/**
 * Exercise 2.1: Leak-Free WebSocket Hook.
 * - Strict dependency array: [roomId, dispatch] (NEVER [messages])
 * - Mandatory teardown: channel.unbind_all(), pusher.unsubscribe(), pusher.disconnect()
 * - Credentials sourced strictly via import.meta.env.VITE_PUSHER_*
 */
export function useRealtimeRoom(roomId) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!roomId) return undefined;

    const pusherKey = import.meta.env.VITE_PUSHER_KEY;
    const pusherCluster = import.meta.env.VITE_PUSHER_CLUSTER || 'ap1';

    // Track single socket lifecycle per room mount
    dispatch({ type: 'INCREMENT_SOCKET_COUNT' });

    if (pusherKey && pusherKey !== 'your_pusher_key_here') {
      const pusher = new Pusher(pusherKey, {
        cluster: pusherCluster,
      });

      const channelName = `room-${roomId}`;
      const channel = pusher.subscribe(channelName);

      channel.bind('chat-message', (data) => {
        dispatch({ type: 'APPEND_MESSAGE', payload: data });
      });

      channel.bind('new-message', (data) => {
        dispatch({ type: 'APPEND_MESSAGE', payload: data });
      });

      return () => {
        channel.unbind_all();
        pusher.unsubscribe(channelName);
        pusher.disconnect();
      };
    }

    // Local SSE/BroadcastChannel fallback when VITE_PUSHER_KEY is not configured
    const bc =
      typeof BroadcastChannel !== 'undefined'
        ? new BroadcastChannel(`room-${roomId}`)
        : null;

    if (bc) {
      bc.onmessage = (event) => {
        if (event.data) {
          dispatch({ type: 'APPEND_MESSAGE', payload: event.data });
        }
      };
    }

    return () => {
      if (bc) bc.close();
    };
  }, [roomId, dispatch]); // Strict dependency: [roomId, dispatch] only — zero [messages] leak
}
