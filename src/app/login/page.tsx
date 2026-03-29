'use client';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useStore } from '@/lib/store';
import Link from 'next/link';
import { Suspense } from 'react';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { login, currentUser } = useStore();
  const [isSignup, setIsSignup] = useState(params.get('signup') === '1');
  const [isOrg, setIsOrg] = useState(params.get('org') === '1');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (currentUser) {
      router.push(currentUser.onboarded ? '/home' : '/onboarding');
    }
  }, [currentUser, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    if (isSignup && !name.trim()) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    login(email.trim(), name.trim() || email.split('@')[0], isOrg);
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--gradient-hero)', padding: '1.5rem', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <div className="orb orb-1" />
        <div className="orb orb-2" />
      </div>

      <div style={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 10 }}>
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
          ← Back
        </Link>

        <div className="card" style={{ padding: '2.5rem', borderRadius: 'var(--radius-xl)' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>✦</div>
            <h2 className="font-display" style={{ fontSize: '1.6rem' }}>
              {isSignup ? 'Join GoodWorks' : 'Welcome back!'}
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '0.35rem' }}>
              {isSignup ? 'Create your free account in seconds.' : 'Sign in to your account.'}
            </p>
          </div>

          {/* Org toggle */}
          <div style={{ display: 'flex', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', padding: '0.25rem', marginBottom: '1.5rem' }}>
            <button
              className={`tab-btn ${!isOrg ? 'active' : ''}`}
              style={{ flex: 1, borderRadius: 'var(--radius-sm)' }}
              onClick={() => setIsOrg(false)}
            >
              👤 Volunteer
            </button>
            <button
              className={`tab-btn ${isOrg ? 'active' : ''}`}
              style={{ flex: 1, borderRadius: 'var(--radius-sm)' }}
              onClick={() => setIsOrg(true)}
            >
              🏢 Organization
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {isSignup && (
              <div className="form-group">
                <label className="form-label">{isOrg ? 'Organization Name' : 'Full Name'}</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder={isOrg ? 'GreenCity Initiative' : 'Jordan Lee'}
                  required
                />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading}
              style={{ marginTop: '0.5rem' }}
            >
              {loading ? '⏳ Loading...' : isSignup ? '🚀 Create Account' : '→ Sign In'}
            </button>

            <button
              type="button"
              className="btn btn-ghost btn-full"
              style={{ marginTop: '0.75rem' }}
            >
              🔵 Continue with Google
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {isSignup ? 'Already have an account? ' : 'New here? '}
            <button
              onClick={() => setIsSignup(v => !v)}
              style={{ color: 'var(--teal-400)', fontWeight: 600 }}
            >
              {isSignup ? 'Sign in' : 'Create account'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
