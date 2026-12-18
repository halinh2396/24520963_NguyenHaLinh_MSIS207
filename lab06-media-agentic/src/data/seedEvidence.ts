import type { Story } from '../types/post';

export const SEED_STORIES: Story[] = [
  {
    _id: 'story-himass-01',
    playerTag: 'Himass (POV Cam)',
    stageLabel: 'VCS Spring — Map 2',
    summary: '60fps handcam telemetry verified; zero macro injection detected.',
    avatarUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=240&auto=format&fit=crop',
    timestamp: '2026-12-17T08:15:00.000Z',
    severity: 'nominal',
  },
  {
    _id: 'story-tanvuu-02',
    playerTag: 'TanVuu (Frame Audit)',
    stageLabel: 'Riot Replay Sync',
    summary: 'Packet jitter delta 14ms logged across tournament LAN node.',
    avatarUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=240&auto=format&fit=crop',
    timestamp: '2026-12-17T09:30:00.000Z',
    severity: 'marginal',
  },
  {
    _id: 'story-halinh-03',
    playerTag: 'Nguyen Ha Linh (24520963)',
    stageLabel: 'S3T Moderator Audit',
    summary: 'Presigned R2/S3 pipeline & Zod v4 runtime verification active.',
    avatarUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=240&auto=format&fit=crop',
    timestamp: '2026-12-17T10:45:00.000Z',
    severity: 'nominal',
  },
];

export const SEED_POSTS = [
  {
    _id: 'post-evidence-24520963-01',
    authorUid: 'uit-24520963-nguyenhalinh',
    username: 'Nguyen Ha Linh (24520963)',
    caption:
      'Verified match dossier #01: Frame-by-frame recoil telemetry and signed R2 evidence bundle for #JusticeForHimassTanVuu.',
    mediaUrl:
      'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=960&auto=format&fit=crop',
    createdAt: '2026-12-17T11:00:00.000Z',
    verifiedCount: 42,
  },
  {
    _id: 'post-evidence-24520963-02',
    authorUid: 's3t-moderator-02',
    username: 'S3T Integrity Desk',
    caption:
      'Network waterfall & server tick audit confirming zero unauthorized peripheral hooks during Game 3.',
    mediaUrl:
      'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=960&auto=format&fit=crop',
    createdAt: '2026-12-17T10:20:00.000Z',
    verifiedCount: 29,
  },
];
