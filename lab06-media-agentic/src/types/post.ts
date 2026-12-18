import { z } from 'zod';

/**
 * Exercise 0.1 & Sprint 1: Strict Zod v4 Runtime Schema Contracts
 * Prevents unvalidated API/WebSocket payloads from entering React 19 state.
 */
export const PostSchema = z.object({
  _id: z.string().min(1),
  authorUid: z.string().min(1),
  username: z.string().min(1).max(60),
  caption: z.string().min(1).max(500),
  mediaUrl: z.string().url(),
  createdAt: z.string().datetime(),
  verifiedCount: z.number().int().nonnegative().optional().default(0),
});

export type Post = z.infer<typeof PostSchema>;

export const StorySchema = z.object({
  _id: z.string().min(1),
  playerTag: z.string().min(1),
  stageLabel: z.string().min(1),
  summary: z.string().min(1),
  avatarUrl: z.string().url(),
  timestamp: z.string().datetime(),
  severity: z.enum(['nominal', 'marginal', 'critical']),
});

export type Story = z.infer<typeof StorySchema>;

export const AuthCredentialsSchema = z.object({
  email: z.string().email('Please enter a valid UIT/personal email address'),
  displayName: z.string().min(2, 'Display name must be at least 2 characters').max(50),
});

export type AuthCredentials = z.infer<typeof AuthCredentialsSchema>;

export interface PostProps {
  post: Post;
}

export interface StoryProps {
  story: Story;
  isSelected: boolean;
  onSelect: (storyId: string) => void;
}
