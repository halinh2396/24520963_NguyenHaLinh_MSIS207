import React, { useId, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import type { SessionUser } from '../lib/firebase';
import { PostSchema, type Post } from '../types/post';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
const MAX_FILE_BYTES = 5 * 1024 * 1024;

interface EvidenceUploadFormProps {
  user: SessionUser | null;
  onRequireAuth: () => void;
  onPostCreated: (post: Post) => void;
}

/**
 * Sprint 1 & Sprint 2: Native browser File + Signed Direct Upload Form.
 * - Zero Node.js 'form-data' imports
 * - Zero cloud storage secrets in client bundle
 * - Two-tier guard: client MIME/size check + server /api/v2/media/sign Zod check
 */
export const EvidenceUploadForm: React.FC<EvidenceUploadFormProps> = ({
  user,
  onRequireAuth,
  onPostCreated,
}) => {
  const captionId = useId();
  const fileInputId = useId();

  const [caption, setCaption] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setErrorMsg(null);
    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type as (typeof ALLOWED_MIME_TYPES)[number])) {
      setErrorMsg('Unsupported file format. Only JPEG, PNG, and WEBP are allowed.');
      setSelectedFile(null);
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setErrorMsg('File exceeds the 5MB maximum upload boundary.');
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const uploadBinaryWithProgress = (uploadUrl: string, file: File): Promise<void> => {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('PUT', uploadUrl, true);
      xhr.setRequestHeader('Content-Type', file.type);

      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable) {
          setProgress(Math.round((evt.loaded / evt.total) * 100));
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          setProgress(100);
          resolve();
        } else {
          reject(new Error(`Direct storage upload failed with HTTP ${xhr.status}`));
        }
      };

      xhr.onerror = () => reject(new Error('Network error during direct media upload'));
      xhr.send(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMessage(null);

    if (!user) {
      onRequireAuth();
      return;
    }

    if (!caption.trim()) {
      setErrorMsg('Please enter an evidence caption before publishing.');
      return;
    }

    if (!selectedFile) {
      setErrorMsg('Please select an image file (JPEG, PNG, or WEBP <= 5MB).');
      return;
    }

    try {
      setUploading(true);
      setProgress(10);

      const idToken = await user.getIdToken();
      const signRes = await fetch('/api/v2/media/sign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          mimeType: selectedFile.type,
          size: selectedFile.size,
        }),
      });

      if (!signRes.ok) {
        const errPayload = (await signRes.json().catch(() => ({}))) as { error?: string };
        throw new Error(errPayload.error ?? `Signing endpoint rejected with HTTP ${signRes.status}`);
      }

      const { uploadUrl, publicUrl, mode } = (await signRes.json()) as {
        uploadUrl: string;
        publicUrl: string;
        mode?: string;
      };

      if (mode === 'local-presigned-sim') {
        setProgress(100);
      } else {
        await uploadBinaryWithProgress(uploadUrl, selectedFile);
      }

      const postRes = await fetch('/api/v2/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          username: user.displayName,
          caption: caption.trim(),
          mediaUrl: publicUrl,
        }),
      });

      if (!postRes.ok) {
        throw new Error(`Post persistence failed with HTTP ${postRes.status}`);
      }

      const createdRaw: unknown = await postRes.json();
      const parsedPost = PostSchema.safeParse(createdRaw);
      if (!parsedPost.success) {
        throw new Error('Server returned an invalid Post contract.');
      }

      onPostCreated(parsedPost.data);
      setCaption('');
      setSelectedFile(null);
      setStatusMessage('Signed direct upload & metadata persistence complete.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unexpected upload error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <form className="upload-card" onSubmit={handleSubmit} aria-label="Evidence upload form">
      <div className="upload-card__header">
        <UploadCloud size={20} aria-hidden="true" />
        <h2>Submit Signed Media Evidence</h2>
      </div>

      <div className="field-group">
        <label htmlFor={captionId}>Evidence Dossier Caption</label>
        <textarea
          id={captionId}
          rows={2}
          placeholder="Describe match timestamp, telemetry observation, or verification note..."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          disabled={uploading}
        />
      </div>

      <div className="field-group">
        <label htmlFor={fileInputId}>Upload Verified Evidence (JPEG, PNG, WEBP &le; 5MB)</label>
        <input
          id={fileInputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          disabled={uploading}
        />
      </div>

      {uploading && (
        <div className="progress-track" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      )}

      {errorMsg && (
        <p className="error-banner" role="alert">
          {errorMsg}
        </p>
      )}

      {statusMessage && (
        <p className="success-banner" role="status">
          {statusMessage}
        </p>
      )}

      <div className="upload-card__footer">
        <span className="upload-hint">
          Direct-to-bucket presigned PUT (Zero GridFS / Zero Node RAM proxy)
        </span>
        <button type="submit" className="btn btn--primary" disabled={uploading}>
          {uploading ? `Uploading ${progress}%...` : 'Sign & Publish Evidence'}
        </button>
      </div>
    </form>
  );
};
