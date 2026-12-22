'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { api } from '@/lib/api';
import { useAuth } from './AuthProvider';

const GOOGLE_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

// Used by both the login and the register page.
export default function AuthForm({ mode }) {
  const isRegister = mode === 'register';
  const { user, login } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get('next');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Only allow paths inside our own site, so a link cannot send users elsewhere.
  const target = next?.startsWith('/') && !next.startsWith('//') && !next.includes('\\') ? next : '/dashboard';

  // After login (or if already logged in), go to the page the user wanted.
  useEffect(() => {
    if (user) router.replace(target);
  }, [user, target, router]);

  async function send(path, body) {
    setError('');
    setBusy(true);
    try {
      login(await api(path, { method: 'POST', body }));
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  function onSubmit(event) {
    event.preventDefault();
    send(`/auth/${mode}`, Object.fromEntries(new FormData(event.target)));
  }

  return (
    <div className="auth card">
      <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
      <form onSubmit={onSubmit} className="stack">
        {isRegister && (
          <label>
            Name
            <input name="name" required minLength={2} maxLength={60} autoComplete="name" />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" spellCheck={false} required autoComplete="email" />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            required
            minLength={isRegister ? 8 : 1}
            maxLength={72}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
          />
        </label>
        {isRegister && (
          <label>
            I want to
            <select name="role">
              <option value="STUDENT">Learn (student)</option>
              <option value="INSTRUCTOR">Teach (instructor)</option>
            </select>
          </label>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" disabled={busy}>
          {busy ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
        </button>
      </form>

      {GOOGLE_ID && (
        <div className="google">
          <GoogleOAuthProvider clientId={GOOGLE_ID}>
            <GoogleLogin
              onSuccess={({ credential }) => send('/auth/google', { credential })}
              onError={() => setError('Google sign-in failed')}
            />
          </GoogleOAuthProvider>
        </div>
      )}

      <p className="muted">
        {isRegister ? 'Already have an account? ' : 'New to Cognora? '}
        <Link href={`${isRegister ? '/login' : '/register'}?next=${encodeURIComponent(target)}`}>
          {isRegister ? 'Log in' : 'Sign up'}
        </Link>
      </p>
    </div>
  );
}
