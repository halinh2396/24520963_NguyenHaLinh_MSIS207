import React, { useState } from 'react';
import { CheckCircle2, Heart, Share2 } from 'lucide-react';
import type { PostProps } from '../types/post';

/**
 * Sprint 1 & HW Contract: WCAG 2.2 AA EvidencePostCard
 * - Semantic <button> elements (never clickable <div>)
 * - Dynamic aria-pressed & aria-label attributes
 * - Zero console.log debugging inside JSX
 */
export const EvidencePostCard: React.FC<PostProps> = ({ post }) => {
  const [liked, setLiked] = useState(false);
  const [verified, setVerified] = useState(false);
  const [shared, setShared] = useState(false);

  const displayVerifyCount = (post.verifiedCount ?? 0) + (verified ? 1 : 0);

  return (
    <article className="evidence-card">
      <header className="evidence-card__header">
        <div>
          <h3>{post.username}</h3>
          <span className="evidence-card__uid">UID: {post.authorUid}</span>
        </div>
        <time dateTime={post.createdAt}>
          {new Date(post.createdAt).toLocaleString('en-GB', {
            dateStyle: 'medium',
            timeStyle: 'short',
          })}
        </time>
      </header>

      <img
        src={post.mediaUrl}
        alt={post.caption}
        loading="lazy"
        className="evidence-card__media"
      />

      <p className="evidence-card__caption">{post.caption}</p>

      <footer className="evidence-card__actions">
        <button
          type="button"
          className={`action-btn ${liked ? 'action-btn--active' : ''}`}
          aria-pressed={liked}
          aria-label={`Like evidence post by ${post.username}`}
          onClick={() => setLiked((v) => !v)}
        >
          <Heart size={18} aria-hidden="true" />
          <span>{liked ? 'Liked' : 'Like'}</span>
        </button>

        <button
          type="button"
          className={`action-btn ${verified ? 'action-btn--verified' : ''}`}
          aria-pressed={verified}
          aria-label={`Verify evidence post by ${post.username}, current count ${displayVerifyCount}`}
          onClick={() => setVerified((v) => !v)}
        >
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>
            {verified ? 'Evidence Verified' : 'Verify Evidence'} ({displayVerifyCount})
          </span>
        </button>

        <button
          type="button"
          className={`action-btn ${shared ? 'action-btn--active' : ''}`}
          aria-pressed={shared}
          aria-label={`Share evidence post by ${post.username}`}
          onClick={() => setShared((v) => !v)}
        >
          <Share2 size={18} aria-hidden="true" />
          <span>{shared ? 'Link Copied' : 'Share'}</span>
        </button>
      </footer>
    </article>
  );
};
