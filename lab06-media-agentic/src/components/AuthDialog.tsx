import React, { useEffect, useId, useRef, useState } from 'react';
import { AuthCredentialsSchema } from '../types/post';
import type { SessionUser } from '../lib/firebase';

interface AuthDialogProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (user: SessionUser) => void;
}

/**
 * Exercise 0.1: Semantic native <dialog> modal with useId() label association
 * and native form onSubmit + Zod runtime validation.
 */
export const AuthDialog: React.FC<AuthDialogProps> = ({ open, onClose, onAuthenticated }) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const nameId = useId();
  const emailId = useId();

  const [displayName, setDisplayName] = useState('Nguyen Ha Linh (24520963)');
  const [email, setEmail] = useState('24520963@gm.uit.edu.vn');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = AuthCredentialsSchema.safeParse({ email, displayName });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Invalid credentials');
      return;
    }

    setErrorMsg(null);
    onAuthenticated({
      uid: 'uit-24520963-nguyenhalinh',
      displayName: parsed.data.displayName,
      email: parsed.data.email,
      getIdToken: async () => `demo-bearer-token-24520963`,
    });
    onClose();
  };

  return (
    <dialog ref={dialogRef} className="auth-dialog" aria-labelledby={nameId} onCancel={onClose}>
      <form onSubmit={handleSubmit} className="auth-dialog__form" noValidate>
        <header className="auth-dialog__header">
          <h2>UIT-S3T Evidence Moderator Sign-In</h2>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={onClose}
            aria-label="Close sign-in modal"
          >
            Close
          </button>
        </header>

        <div className="field-group">
          <label htmlFor={nameId}>Student / Moderator Name</label>
          <input
            id={nameId}
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
          />
        </div>

        <div className="field-group">
          <label htmlFor={emailId}>UIT Email</label>
          <input
            id={emailId}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        {errorMsg && (
          <p className="error-banner" role="alert">
            {errorMsg}
          </p>
        )}

        <div className="auth-dialog__actions">
          <button type="submit" className="btn btn--primary">
            Verify &amp; Enter Session
          </button>
        </div>
      </form>
    </dialog>
  );
};
