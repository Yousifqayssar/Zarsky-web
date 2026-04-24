'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useApp } from '@/context/AppContext';
import { Eye, EyeOff, Plane, ArrowLeft, Mail, Lock, User, CheckCircle, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

function friendlyError(code: string): string {
  const map: Record<string, string> = {
    'auth/user-not-found': 'No account found with this email.',
    'auth/wrong-password': 'Incorrect password. Please try again.',
    'auth/invalid-credential': 'Invalid email or password.',
    'auth/email-already-in-use': 'An account with this email already exists.',
    'auth/weak-password': 'Password must be at least 6 characters.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/too-many-requests': 'Too many attempts. Please try again later.',
    'auth/popup-closed-by-user': 'Google sign-in was cancelled.',
    'auth/network-request-failed': 'Network error. Check your connection.',
  };
  return map[code] ?? 'Something went wrong. Please try again.';
}

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    password.length >= 6,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
  const score = checks.filter(Boolean).length;
  const colors = ['#E8112D', '#E8112D', '#F59E0B', '#4CAF50', '#4CAF50'];
  const labels = ['', 'Weak', 'Weak', 'Fair', 'Strong'];
  if (!password) return null;
  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
        {[0, 1, 2, 3].map(i => (
          <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i < score ? colors[score] : '#1E2D45', transition: 'background 0.3s' }} />
        ))}
      </div>
      <p style={{ fontSize: 11, color: score > 0 ? colors[score] : '#4A5A72' }}>{labels[score]}</p>
    </div>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useApp();
  const [isSignUp, setIsSignUp] = useState(searchParams.get('tab') === 'signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  useEffect(() => { if (user) router.replace('/'); }, [user, router]);

  const handleAuth = async () => {
    setError(''); setSuccess('');
    if (isSignUp && !name.trim()) { setError('Please enter your full name.'); return; }
    if (!email.trim()) { setError('Please enter your email address.'); return; }
    if (!password) { setError('Please enter your password.'); return; }
    if (isSignUp && password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    try {
      if (isSignUp) await createUserWithEmailAndPassword(auth, email, password);
      else await signInWithEmailAndPassword(auth, email, password);
      router.replace('/');
    } catch (e: unknown) {
      const code = (e as { code?: string }).code ?? '';
      setError(friendlyError(code));
    } finally { setLoading(false); }
  };

  const handleGoogle = async () => {
    setError(''); setSuccess('');
    setGoogleLoading(true);
    try { await signInWithPopup(auth, new GoogleAuthProvider()); router.replace('/'); }
    catch (e: unknown) {
      const code = (e as { code?: string }).code ?? '';
      setError(friendlyError(code));
    }
    finally { setGoogleLoading(false); }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) { setError('Enter your email above to reset your password.'); return; }
    setLoading(true); setError('');
    try {
      await sendPasswordResetEmail(auth, email);
      setResetSent(true);
      setSuccess('Password reset email sent! Check your inbox.');
    } catch (e: unknown) {
      const code = (e as { code?: string }).code ?? '';
      setError(friendlyError(code));
    } finally { setLoading(false); }
  };

  const switchMode = () => { setIsSignUp(v => !v); setError(''); setSuccess(''); setResetSent(false); };

  const inputStyle = (field: string): React.CSSProperties => ({
    width: '100%',
    padding: '14px 16px 14px 44px',
    borderRadius: 14,
    outline: 'none',
    fontSize: 14,
    background: '#080C14',
    border: `1.5px solid ${focusedField === field ? '#C9A84C' : '#1E2D45'}`,
    color: '#F0F2F8',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s',
  });

  const STATS = [
    { value: '500+', label: 'Destinations' },
    { value: '200+', label: 'Airlines' },
    { value: '2M+', label: 'Travelers' },
    { value: '4.9★', label: 'App Rating' },
  ];

  const TESTIMONIALS = [
    { text: 'Found a $240 deal to Tokyo in under 2 minutes!', name: 'Sara M.', avatar: 'S' },
    { text: 'Booking was seamless. Best flight app I\'ve used.', name: 'James R.', avatar: 'J' },
    { text: 'SkyZar points saved me $80 on my last flight.', name: 'Aisha K.', avatar: 'A' },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#0A0E1A' }}>
      <style>{`
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
        @keyframes shimmer { 0%{opacity:0.3} 50%{opacity:0.7} 100%{opacity:0.3} }
        @keyframes routePulse { 0%,100%{opacity:0.4} 50%{opacity:1} }
        @media(max-width:900px){ .login-left{display:none!important} }
      `}</style>

      {/* ── Left decorative panel ── */}
      <div className="login-left" style={{
        width: '50%', flexShrink: 0, position: 'relative', display: 'flex',
        flexDirection: 'column', justifyContent: 'space-between',
        padding: '48px', overflow: 'hidden',
        background: 'linear-gradient(145deg,#080F1E,#0C1628,#080F1E)',
        borderRight: '1px solid #1A2236',
      }}>
        {/* Dot grid */}
        <div style={{ position: 'absolute', inset: 0, opacity: 0.04,
          backgroundImage: 'radial-gradient(#C9A84C 1px, transparent 1px)',
          backgroundSize: '28px 28px' }} />

        {/* Glow orbs */}
        <div style={{ position: 'absolute', top: '20%', left: '-60px', width: 300, height: 300,
          borderRadius: '50%', background: 'radial-gradient(circle,#C9A84C22,transparent 70%)',
          animation: 'shimmer 4s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: '15%', right: '-40px', width: 240, height: 240,
          borderRadius: '50%', background: 'radial-gradient(circle,#4A8FA422,transparent 70%)',
          animation: 'shimmer 6s ease-in-out infinite 2s' }} />

        {/* Logo */}
        <Link href="/" style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{ width: 44, height: 44, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(201,168,76,0.12)', border: '1.5px solid rgba(201,168,76,0.4)' }}>
            <Plane size={22} style={{ color: '#C9A84C' }} />
          </div>
          <span style={{ fontSize: 26, fontWeight: 900 }}>
            <span style={{ color: '#F0F2F8' }}>Sky</span><span style={{ color: '#C9A84C' }}>Zar</span>
          </span>
        </Link>

        {/* Hero text */}
        <div style={{ position: 'relative' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px', borderRadius: 20,
            background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)', marginBottom: 20 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#4CAF50', animation: 'routePulse 2s infinite' }} />
            <span style={{ color: '#C9A84C', fontSize: 12, fontWeight: 700 }}>Live deals available now</span>
          </div>

          <h2 style={{ color: '#F0F2F8', fontSize: 'clamp(1.8rem,3vw,2.6rem)', fontWeight: 900, lineHeight: 1.15, marginBottom: 16 }}>
            Your next<br />
            <span style={{ color: '#C9A84C' }}>adventure</span><br />
            starts here.
          </h2>
          <p style={{ color: '#8A9BB8', fontSize: 15, lineHeight: 1.6, maxWidth: 340, marginBottom: 32 }}>
            Join millions of travelers finding the best flight deals with SkyZar. Fast, secure, and always the best price.
          </p>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 36 }}>
            {STATS.map(({ value, label }) => (
              <div key={label} style={{ padding: '16px 18px', borderRadius: 16,
                background: 'rgba(14,20,32,0.8)', border: '1px solid #1E2D45' }}>
                <p style={{ color: '#C9A84C', fontSize: 22, fontWeight: 900, lineHeight: 1 }}>{value}</p>
                <p style={{ color: '#4A5A72', fontSize: 12, marginTop: 4 }}>{label}</p>
              </div>
            ))}
          </div>

          {/* Testimonials */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {TESTIMONIALS.map(({ text, name: tName, avatar }) => (
              <div key={tName} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 14px',
                borderRadius: 14, background: 'rgba(14,20,32,0.6)', border: '1px solid #1A2236' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', flexShrink: 0, display: 'flex',
                  alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800,
                  background: 'rgba(201,168,76,0.12)', color: '#C9A84C', border: '1.5px solid rgba(201,168,76,0.3)' }}>
                  {avatar}
                </div>
                <div>
                  <p style={{ color: '#F0F2F8', fontSize: 13, lineHeight: 1.4 }}>"{text}"</p>
                  <p style={{ color: '#4A5A72', fontSize: 11, marginTop: 4 }}>— {tName}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p style={{ position: 'relative', fontSize: 12, color: '#3A4A62' }}>
          © {new Date().getFullYear()} SkyZar. All rights reserved.
        </p>
      </div>

      {/* ── Right form panel ── */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 24px', overflowY: 'auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          style={{ width: '100%', maxWidth: 420 }}
        >
          {/* Mobile back link */}
          <Link href="/" style={{ display: 'none' }} className="mobile-back">
            <ArrowLeft size={15} /> Back to home
          </Link>
          <style>{`@media(max-width:900px){.mobile-back{display:flex!important;align-items:center;gap:6px;color:#8A9BB8;text-decoration:none;font-size:13px;margin-bottom:28px;}}`}</style>

          {/* Mobile logo */}
          <div style={{ display: 'none', alignItems: 'center', gap: 10, marginBottom: 32 }} className="mobile-logo">
            <style>{`@media(max-width:900px){.mobile-logo{display:flex!important}}`}</style>
            <div style={{ width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(201,168,76,0.12)', border: '1.5px solid rgba(201,168,76,0.4)' }}>
              <Plane size={18} style={{ color: '#C9A84C' }} />
            </div>
            <span style={{ fontSize: 22, fontWeight: 900 }}>
              <span style={{ color: '#F0F2F8' }}>Sky</span><span style={{ color: '#C9A84C' }}>Zar</span>
            </span>
          </div>

          {/* Heading */}
          <AnimatePresence mode="wait">
            <motion.div key={isSignUp ? 'signup' : 'signin'}
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2 }}>
              <h1 style={{ color: '#F0F2F8', fontSize: 28, fontWeight: 900, marginBottom: 6 }}>
                {isSignUp ? 'Create account' : 'Welcome back'}
              </h1>
              <p style={{ color: '#8A9BB8', fontSize: 14, marginBottom: 28 }}>
                {isSignUp ? 'Join SkyZar — it\'s free forever.' : 'Sign in to continue your journey.'}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Google button */}
          <motion.button
            whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
            onClick={handleGoogle} disabled={loading || googleLoading}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
              padding: '14px', borderRadius: 14, fontWeight: 700, fontSize: 14, cursor: (loading || googleLoading) ? 'not-allowed' : 'pointer',
              background: '#0E1420', border: '1.5px solid #1E2D45', color: '#F0F2F8',
              marginBottom: 20, boxSizing: 'border-box', opacity: (loading || googleLoading) ? 0.6 : 1, transition: 'opacity 0.15s',
            }}>
            {googleLoading ? (
              <div style={{ width: 18, height: 18, borderRadius: '50%', border: '2px solid #2A3A55', borderTopColor: '#C9A84C', animation: 'spin 0.7s linear infinite' }} />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            )}
            Continue with Google
          </motion.button>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{ flex: 1, height: 1, background: '#1E2D45' }} />
            <span style={{ color: '#3A4A62', fontSize: 12, fontWeight: 600 }}>OR</span>
            <div style={{ flex: 1, height: 1, background: '#1E2D45' }} />
          </div>

          {/* Form fields */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <AnimatePresence>
              {isSignUp && (
                <motion.div key="name-field"
                  initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                  style={{ overflow: 'hidden' }}>
                  <div style={{ paddingBottom: 2 }}>
                    <label style={{ display: 'block', color: '#8A9BB8', fontSize: 12, fontWeight: 700, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Full Name</label>
                    <div style={{ position: 'relative' }}>
                      <User size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: focusedField === 'name' ? '#C9A84C' : '#3A4A62', transition: 'color 0.2s' }} />
                      <input value={name} onChange={e => setName(e.target.value)}
                        onFocus={() => setFocusedField('name')} onBlur={() => setFocusedField(null)}
                        placeholder="John Doe" style={inputStyle('name')} />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label style={{ display: 'block', color: '#8A9BB8', fontSize: 12, fontWeight: 700, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: focusedField === 'email' ? '#C9A84C' : '#3A4A62', transition: 'color 0.2s' }} />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  onFocus={() => setFocusedField('email')} onBlur={() => setFocusedField(null)}
                  placeholder="you@example.com" style={inputStyle('email')} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <label style={{ color: '#8A9BB8', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Password</label>
                {!isSignUp && (
                  <button onClick={handleForgotPassword} disabled={resetSent || loading}
                    style={{ background: 'none', border: 'none', color: resetSent ? '#4CAF50' : '#C9A84C', fontSize: 12, fontWeight: 600, cursor: resetSent ? 'default' : 'pointer', padding: 0 }}>
                    {resetSent ? '✓ Email sent' : 'Forgot password?'}
                  </button>
                )}
              </div>
              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: focusedField === 'pw' ? '#C9A84C' : '#3A4A62', transition: 'color 0.2s' }} />
                <input type={showPw ? 'text' : 'password'} value={password}
                  onChange={e => setPassword(e.target.value)}
                  onFocus={() => setFocusedField('pw')} onBlur={() => setFocusedField(null)}
                  onKeyDown={e => e.key === 'Enter' && handleAuth()}
                  placeholder="••••••••"
                  style={{ ...inputStyle('pw'), paddingRight: 44 }} />
                <button onClick={() => setShowPw(v => !v)} tabIndex={-1}
                  style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#3A4A62', padding: 0, display: 'flex' }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {isSignUp && <PasswordStrength password={password} />}
            </div>
          </div>

          {/* Error / success */}
          <AnimatePresence>
            {error && (
              <motion.div key="error" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginTop: 14, padding: '12px 14px',
                  borderRadius: 12, background: 'rgba(232,17,45,0.06)', border: '1px solid rgba(232,17,45,0.2)' }}>
                <AlertCircle size={15} style={{ color: '#E8112D', flexShrink: 0, marginTop: 1 }} />
                <p style={{ color: '#E8112D', fontSize: 13 }}>{error}</p>
              </motion.div>
            )}
            {success && !error && (
              <motion.div key="success" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginTop: 14, padding: '12px 14px',
                  borderRadius: 12, background: 'rgba(76,175,80,0.06)', border: '1px solid rgba(76,175,80,0.2)' }}>
                <CheckCircle size={15} style={{ color: '#4CAF50', flexShrink: 0, marginTop: 1 }} />
                <p style={{ color: '#4CAF50', fontSize: 13 }}>{success}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit button */}
          <motion.button
            whileHover={{ scale: loading ? 1 : 1.01 }}
            whileTap={{ scale: loading ? 1 : 0.98 }}
            onClick={handleAuth} disabled={loading || googleLoading}
            style={{
              width: '100%', padding: '15px', borderRadius: 14, fontWeight: 800, fontSize: 15, marginTop: 18,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              cursor: loading ? 'not-allowed' : 'pointer',
              background: loading ? '#1E2D45' : 'linear-gradient(135deg,#D4A84C,#C9A84C)',
              color: loading ? '#4A5A72' : '#0A0E1A',
              border: 'none', boxSizing: 'border-box',
              boxShadow: loading ? 'none' : '0 4px 24px rgba(201,168,76,0.3)',
              transition: 'all 0.2s',
            }}>
            {loading ? (
              <>
                <div style={{ width: 16, height: 16, borderRadius: '50%', border: '2px solid #3A4A62', borderTopColor: '#C9A84C', animation: 'spin 0.7s linear infinite' }} />
                Please wait...
              </>
            ) : isSignUp ? 'Create Account' : 'Sign In'}
          </motion.button>
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>

          {/* Switch mode */}
          <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: '#4A5A72' }}>
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button onClick={switchMode}
              style={{ background: 'none', border: 'none', color: '#C9A84C', fontWeight: 700, fontSize: 14, cursor: 'pointer', padding: 0 }}>
              {isSignUp ? 'Sign In' : 'Sign Up Free'}
            </button>
          </p>

          {/* Trust badges */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 28, paddingTop: 20, borderTop: '1px solid #1A2236' }}>
            {['SSL Secured', 'No spam', 'Free forever'].map(badge => (
              <div key={badge} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <CheckCircle size={12} style={{ color: '#4CAF50' }} />
                <span style={{ color: '#3A4A62', fontSize: 11, fontWeight: 600 }}>{badge}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense><LoginContent /></Suspense>;
}
