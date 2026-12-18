import React from 'react';
import type { StoryProps } from '../types/post';

interface StoriesStripProps {
  stories: StoryProps['story'][];
  selectedStoryId: string | null;
  onSelectStory: (storyId: string) => void;
}

/**
 * Sprint 1: Accessible StoriesStrip component with semantic <button> and aria-pressed.
 */
export const StoriesStrip: React.FC<StoriesStripProps> = ({
  stories,
  selectedStoryId,
  onSelectStory,
}) => {
  return (
    <section className="stories-strip" aria-label="Real-time player incident logs">
      <div className="stories-strip__header">
        <h2>Incident Stories</h2>
        <span className="badge badge--info">Live Telemetry</span>
      </div>
      <div className="stories-strip__list" role="list">
        {stories.map((story) => {
          const isSelected = selectedStoryId === story._id;
          return (
            <button
              key={story._id}
              type="button"
              className={`story-pill ${isSelected ? 'story-pill--active' : ''}`}
              aria-pressed={isSelected}
              aria-label={`Inspect incident story for ${story.playerTag} (${story.stageLabel})`}
              onClick={() => onSelectStory(story._id)}
            >
              <img
                src={story.avatarUrl}
                alt={story.playerTag}
                className="story-pill__avatar"
                loading="lazy"
              />
              <div className="story-pill__meta">
                <strong>{story.playerTag}</strong>
                <span>{story.stageLabel}</span>
              </div>
              <span className={`severity-dot severity-dot--${story.severity}`} aria-hidden="true" />
            </button>
          );
        })}
      </div>
    </section>
  );
};
