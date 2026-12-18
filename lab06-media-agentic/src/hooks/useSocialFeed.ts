import { useCallback, useEffect, useState } from 'react';
import Pusher from 'pusher-js';
import { PostSchema, type Post } from '../types/post';

/**
 * Pure helper for _id deduplication, exported for Vitest unit testing.
 */
export function mergeDeltaPost(prev: Post[], incoming: Post): Post[] {
  return prev.some((p) => p._id === incoming._id) ? prev : [incoming, ...prev];
}

/**
 * Exercise 0.2 & Sprint 1: Real-time Pusher delta-state hook.
 * - Zero full /posts collection refetches on events
 * - Validates raw events with Zod PostSchema.safeParse
 * - Explicit unmount teardown (unbind_all, unsubscribe, disconnect)
 */
export function useSocialFeed(initialPosts: Post[]) {
  const [posts, setPosts] = useState<Post[]>(initialPosts);

  const prependPost = useCallback((post: Post) => {
    setPosts((prev) => mergeDeltaPost(prev, post));
  }, []);

  useEffect(() => {
    const pusherKey = import.meta.env.VITE_PUSHER_KEY;
    const pusherCluster = import.meta.env.VITE_PUSHER_CLUSTER;

    if (!pusherKey || pusherKey === 'your_pusher_key' || !pusherCluster) {
      return;
    }

    const pusher = new Pusher(pusherKey, {
      cluster: pusherCluster,
    });

    const channel = pusher.subscribe('posts');
    channel.bind('inserted', (rawDoc: unknown) => {
      const parsed = PostSchema.safeParse(rawDoc);
      if (!parsed.success) return;
      setPosts((prev) => mergeDeltaPost(prev, parsed.data));
    });

    return () => {
      channel.unbind_all();
      pusher.unsubscribe('posts');
      pusher.disconnect();
    };
  }, []);

  return { posts, prependPost };
}
