import React from 'react';
import type { Post } from '../types/post';
import { EvidencePostCard } from './EvidencePostCard';

interface PostStreamProps {
  posts: Post[];
}

/**
 * Sprint 1: PostStream enforcing stable key={post._id} reconciliation.
 */
export const PostStream: React.FC<PostStreamProps> = ({ posts }) => {
  if (posts.length === 0) {
    return (
      <section className="post-stream post-stream--empty" aria-live="polite">
        <p>No verified evidence posts yet. Upload the first signed media dossier above.</p>
      </section>
    );
  }

  return (
    <section className="post-stream" aria-label="Verified evidence feed" aria-live="polite">
      {posts.map((post) => (
        <EvidencePostCard key={post._id} post={post} />
      ))}
    </section>
  );
};
