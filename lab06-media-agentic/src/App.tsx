import React, { useEffect, useState } from 'react';
import { ShieldCheck, UserCheck } from 'lucide-react';
import { AuthDialog } from './components/AuthDialog';
import { EvidenceUploadForm } from './components/EvidenceUploadForm';
import { PostStream } from './components/PostStream';
import { StoriesStrip } from './components/StoriesStrip';
import { SEED_POSTS, SEED_STORIES } from './data/seedEvidence';
import { useSocialFeed } from './hooks/useSocialFeed';
import { signOutSession, subscribeAuthSession, type SessionUser } from './lib/firebase';
import { PostSchema } from './types/post';

export const App: React.FC = () => {
  const [user, setUser] = useState<SessionUser | null>({
    uid: 'uit-24520963-nguyenhalinh',
    displayName: 'Nguyen Ha Linh (24520963)',
    email: '24520963@gm.uit.edu.vn',
    getIdToken: async () => 'demo-bearer-token-24520963',
  });
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(
    SEED_STORIES[0]?._id ?? null,
  );

  const { posts, prependPost } = useSocialFeed(SEED_POSTS);

  // Exercise 0.1: Single auth subscription on mount (never [user, username])
  useEffect(() => {
    const unsubscribe = subscribeAuthSession((nextUser) => {
      if (nextUser) setUser(nextUser);
    });
    return () => unsubscribe();
  }, []);

  // Hydrate initial posts from Express 5 /api/v2/posts if server is running
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/v2/posts', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : []))
      .then((rawList: unknown) => {
        if (!Array.isArray(rawList)) return;
        for (const item of rawList) {
          const parsed = PostSchema.safeParse(item);
          if (parsed.success) prependPost(parsed.data);
        }
      })
      .catch(() => {
        // Offline / seed mode fallback
      });

    return () => controller.abort();
  }, [prependPost]);

  const activeStory = SEED_STORIES.find((s) => s._id === selectedStoryId) ?? SEED_STORIES[0];

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="top-bar__brand">
          <ShieldCheck size={24} className="brand-icon" aria-hidden="true" />
          <div>
            <h1>#JusticeForHimassTanVuu — S3T Lab 6</h1>
            <p className="top-bar__subtitle">
              MSIS207 • Student: <strong>Nguyễn Hà Linh (24520963)</strong> • Ex 0.1–2.1
            </p>
          </div>
        </div>

        <div className="top-bar__session">
          {user ? (
            <div className="session-pill">
              <UserCheck size={16} aria-hidden="true" />
              <span>{user.displayName}</span>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => {
                  void signOutSession();
                  setUser(null);
                }}
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => setAuthDialogOpen(true)}
            >
              Moderator Sign-In
            </button>
          )}
        </div>
      </header>

      <main className="main-grid">
        <StoriesStrip
          stories={SEED_STORIES}
          selectedStoryId={selectedStoryId}
          onSelectStory={(id) => setSelectedStoryId(id)}
        />

        {activeStory && (
          <section className="story-spotlight" aria-label="Selected story telemetry">
            <span className="badge badge--info">{activeStory.stageLabel}</span>
            <strong>{activeStory.playerTag}:</strong> {activeStory.summary}
          </section>
        )}

        <EvidenceUploadForm
          user={user}
          onRequireAuth={() => setAuthDialogOpen(true)}
          onPostCreated={prependPost}
        />

        <PostStream posts={posts} />
      </main>

      <AuthDialog
        open={authDialogOpen}
        onClose={() => setAuthDialogOpen(false)}
        onAuthenticated={(authenticatedUser) => setUser(authenticatedUser)}
      />
    </div>
  );
};
