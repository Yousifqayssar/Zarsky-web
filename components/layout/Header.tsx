'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Plane, Menu, X, User, ChevronDown, Ticket, LogOut, Star, Wallet, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/lib/useTranslation';

export default function Header() {
  const router   = useRouter();
  const pathname = usePathname();
  const { user, userProfile } = useApp();
  const tr = useTranslation();

  const NAV_LINKS = [
    { label: tr.nav.findFlights,  href: '/flights',       badge: 'LIVE' },
    { label: tr.nav.myBookings,   href: '/my-bookings',   badge: null   },
    { label: tr.nav.destinations, href: '/#destinations', badge: null   },
    { label: tr.nav.deals,        href: '/#deals',        badge: 'HOT'  },
  ];

  const [scrolled,      setScrolled]      = useState(false);
  const [mobileOpen,    setMobileOpen]    = useState(false);
  const [userMenuOpen,  setUserMenuOpen]  = useState(false);
  const [notifOpen,     setNotifOpen]     = useState(false);
  const menuRef  = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (menuRef.current  && !menuRef.current.contains(e.target as Node))  setUserMenuOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const isHome    = pathname === '/';
  const glassy    = scrolled || !isHome;

  const handleLogout = async () => {
    await signOut(auth);
    setUserMenuOpen(false);
    router.replace('/login');
  };

  const initials = (userProfile.name || userProfile.email || 'U')[0].toUpperCase();
  const displayName = (userProfile.name || userProfile.email?.split('@')[0] || 'User').slice(0, 16);

  return (
    <>
      <header
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
          transition: 'background 0.4s, border-color 0.4s, box-shadow 0.4s, backdrop-filter 0.4s',
          background:      glassy ? 'rgba(7,10,20,0.92)'            : 'transparent',
          backdropFilter:  glassy ? 'blur(24px) saturate(1.4)'      : 'none',
          borderBottom:    glassy ? '1px solid rgba(30,45,69,0.7)'  : 'none',
          boxShadow:       glassy ? '0 2px 40px rgba(0,0,0,0.35)'  : 'none',
        }}
      >
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 72 }}>

            {/* ── Logo ─────────────────────────────────── */}
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 13, textDecoration: 'none', flexShrink: 0 }}>
              {/* Icon */}
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <div style={{ position: 'absolute', inset: -4, borderRadius: 16, background: 'rgba(201,168,76,0.15)', animation: 'headerPulse 3s ease-in-out infinite', pointerEvents: 'none' }} />
                <div style={{
                  width: 44, height: 44, borderRadius: 14, position: 'relative',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'linear-gradient(135deg,rgba(201,168,76,0.22),rgba(201,168,76,0.06))',
                  border: '1.5px solid rgba(201,168,76,0.5)',
                  boxShadow: '0 0 20px rgba(201,168,76,0.2), inset 0 1px 0 rgba(255,255,255,0.06)',
                }}>
                  <Plane size={19} style={{ color: '#C9A84C' }} />
                </div>
              </div>

              {/* Text */}
              <div>
                <p style={{ fontSize: 22, fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1.15, margin: 0 }}>
                  <span style={{ color: '#F0F2F8' }}>Sky</span>
                  <span style={{ color: '#C9A84C' }}>Zar</span>
                </p>
                <p style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#5A6A82', marginTop: 3, lineHeight: 1 }}>
                  Flight Booking
                </p>
              </div>
            </Link>

            {/* ── Desktop Nav ──────────────────────────── */}
            <nav style={{ display: 'none', alignItems: 'center', gap: 4, margin: '0 24px', flex: 1, justifyContent: 'center' }} className="desktop-nav">
              <style>{`@media(min-width:1024px){.desktop-nav{display:flex!important;}}`}</style>
              {NAV_LINKS.map(({ label, href, badge }) => {
                const active = pathname === href;
                return (
                  <Link key={href} href={href}
                    style={{
                      position: 'relative', padding: '8px 16px', borderRadius: 12, fontSize: 14, fontWeight: 600,
                      textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 7,
                      color: active ? '#C9A84C' : '#8A9BB8',
                      background: active ? 'rgba(201,168,76,0.08)' : 'transparent',
                      transition: 'all 0.18s',
                    }}
                    onMouseEnter={e => { if (!active) { (e.currentTarget as HTMLElement).style.color = '#D0D8E8'; (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)'; } }}
                    onMouseLeave={e => { if (!active) { (e.currentTarget as HTMLElement).style.color = '#8A9BB8'; (e.currentTarget as HTMLElement).style.background = 'transparent'; } }}
                  >
                    {label}
                    {badge && (
                      <span style={{
                        fontSize: 9, fontWeight: 800, padding: '2px 6px', borderRadius: 6, letterSpacing: '0.08em',
                        background: badge === 'LIVE' ? 'rgba(76,175,80,0.15)' : 'rgba(201,168,76,0.15)',
                        color:      badge === 'LIVE' ? '#4CAF50'              : '#C9A84C',
                        border:     `1px solid ${badge === 'LIVE' ? 'rgba(76,175,80,0.3)' : 'rgba(201,168,76,0.3)'}`,
                      }}>
                        {badge}
                      </span>
                    )}
                    {active && <span style={{ position: 'absolute', bottom: 4, left: '50%', transform: 'translateX(-50%)', width: 18, height: 2, borderRadius: 2, background: '#C9A84C' }} />}
                  </Link>
                );
              })}
            </nav>

            {/* ── Right actions ────────────────────────── */}
            <div style={{ display: 'none', alignItems: 'center', gap: 10 }} className="desktop-actions">
              <style>{`@media(min-width:1024px){.desktop-actions{display:flex!important;}}`}</style>

              {user ? (
                <>
                  {/* Points chip */}
                  {(userProfile.points ?? 0) > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 20, background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)' }}>
                      <Star size={12} style={{ color: '#C9A84C' }} fill="#C9A84C" />
                      <span style={{ color: '#C9A84C', fontSize: 13, fontWeight: 700 }}>{userProfile.points?.toLocaleString()} pts</span>
                    </div>
                  )}

                  {/* Notification bell */}
                  <div ref={notifRef} style={{ position: 'relative' }}>
                    <button onClick={() => setNotifOpen(v => !v)}
                      style={{ width: 38, height: 38, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(30,45,69,0.8)', cursor: 'pointer', position: 'relative' }}>
                      <Bell size={16} style={{ color: '#8A9BB8' }} />
                      <span style={{ position: 'absolute', top: 8, right: 8, width: 7, height: 7, borderRadius: '50%', background: '#C9A84C', border: '1.5px solid #070A14' }} />
                    </button>
                    <AnimatePresence>
                      {notifOpen && (
                        <motion.div initial={{ opacity: 0, y: 8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.96 }} transition={{ duration: 0.15 }}
                          style={{ position: 'absolute', right: 0, top: 'calc(100% + 10px)', width: 300, borderRadius: 18, background: '#0B101C', border: '1px solid #1E2D45', boxShadow: '0 24px 60px rgba(0,0,0,0.6)', overflow: 'hidden', zIndex: 100 }}>
                          <div style={{ padding: '14px 16px', borderBottom: '1px solid #111827', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <p style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 14 }}>Notifications</p>
                            <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 10, background: 'rgba(201,168,76,0.12)', color: '#C9A84C', fontWeight: 700 }}>1 new</span>
                          </div>
                          <div style={{ padding: '10px 8px' }}>
                            <button
                              onClick={() => { setNotifOpen(false); router.push('/flights?to=DXB&toCity=Dubai'); }}
                              style={{ width: '100%', padding: '12px 14px', borderRadius: 12, background: 'rgba(201,168,76,0.05)', border: '1px solid rgba(201,168,76,0.15)', cursor: 'pointer', textAlign: 'left', transition: 'background 0.15s, border-color 0.15s' }}
                              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(201,168,76,0.1)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(201,168,76,0.3)'; }}
                              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(201,168,76,0.05)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(201,168,76,0.15)'; }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                                <p style={{ color: '#C9A84C', fontSize: 12, fontWeight: 700 }}>✈ Flash Deal Alert</p>
                                <span style={{ color: '#C9A84C', fontSize: 11, fontWeight: 600 }}>View →</span>
                              </div>
                              <p style={{ color: '#8A9BB8', fontSize: 13, marginBottom: 8 }}>Dubai from $199 — ends tonight at midnight.</p>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px', borderRadius: 8, background: 'linear-gradient(135deg,#D4A84C,#C9A84C)', width: 'fit-content' }}>
                                <span style={{ color: '#0A0E1A', fontSize: 11, fontWeight: 800 }}>Book This Deal</span>
                              </div>
                            </button>
                          </div>
                          <div style={{ padding: '10px 16px', borderTop: '1px solid #111827' }}>
                            <p style={{ color: '#3A4A62', fontSize: 11, textAlign: 'center' }}>Tap a deal to go straight to booking</p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Divider */}
                  <div style={{ width: 1, height: 24, background: '#1E2D45' }} />

                  {/* User menu */}
                  <div ref={menuRef} style={{ position: 'relative' }}>
                    <button onClick={() => setUserMenuOpen(v => !v)}
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 12px 6px 6px', borderRadius: 14, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(30,45,69,0.9)', cursor: 'pointer', transition: 'all 0.18s' }}
                      onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(201,168,76,0.3)')}
                      onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(30,45,69,0.9)')}>
                      {/* Avatar */}
                      <div style={{ width: 32, height: 32, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 900, background: 'linear-gradient(135deg,rgba(201,168,76,0.3),rgba(201,168,76,0.1))', border: '1.5px solid rgba(201,168,76,0.45)', color: '#C9A84C', flexShrink: 0 }}>
                        {initials}
                      </div>
                      <div style={{ textAlign: 'left' }}>
                        <p style={{ color: '#F0F2F8', fontSize: 13, fontWeight: 700, lineHeight: 1.2 }}>{displayName}</p>
                        <p style={{ color: '#4A5A72', fontSize: 11, lineHeight: 1.2 }}>
                          ${userProfile.walletBalance?.toFixed(0) ?? '0'} wallet
                        </p>
                      </div>
                      <ChevronDown size={14} style={{ color: '#4A5A72', transform: userMenuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', flexShrink: 0 }} />
                    </button>

                    <AnimatePresence>
                      {userMenuOpen && (
                        <motion.div initial={{ opacity: 0, y: 8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.97 }} transition={{ duration: 0.15 }}
                          style={{ position: 'absolute', right: 0, top: 'calc(100% + 10px)', width: 240, borderRadius: 20, background: '#0B101C', border: '1px solid #1E2D45', boxShadow: '0 24px 60px rgba(0,0,0,0.6)', overflow: 'hidden', zIndex: 100 }}>

                          {/* User info header */}
                          <div style={{ padding: '16px', borderBottom: '1px solid #111827' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div style={{ width: 40, height: 40, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 900, background: 'linear-gradient(135deg,rgba(201,168,76,0.25),rgba(201,168,76,0.08))', border: '1.5px solid rgba(201,168,76,0.4)', color: '#C9A84C' }}>
                                {initials}
                              </div>
                              <div>
                                <p style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 14 }}>{displayName}</p>
                                <p style={{ color: '#3A4A62', fontSize: 11, marginTop: 2 }}>{userProfile.email}</p>
                              </div>
                            </div>

                            {/* Stats row */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 14 }}>
                              <div style={{ padding: '8px 10px', borderRadius: 10, background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.12)', textAlign: 'center' }}>
                                <p style={{ color: '#C9A84C', fontSize: 15, fontWeight: 900 }}>{userProfile.points?.toLocaleString() ?? 0}</p>
                                <p style={{ color: '#3A4A62', fontSize: 10, fontWeight: 600, marginTop: 1 }}>Points</p>
                              </div>
                              <div style={{ padding: '8px 10px', borderRadius: 10, background: 'rgba(74,143,164,0.06)', border: '1px solid rgba(74,143,164,0.12)', textAlign: 'center' }}>
                                <p style={{ color: '#4A8FA4', fontSize: 15, fontWeight: 900 }}>${userProfile.walletBalance?.toFixed(0) ?? 0}</p>
                                <p style={{ color: '#3A4A62', fontSize: 10, fontWeight: 600, marginTop: 1 }}>Wallet</p>
                              </div>
                            </div>
                          </div>

                          {/* Menu links */}
                          <div style={{ padding: '6px' }}>
                            {[
                              { href: '/profile',     icon: User,   label: tr.nav.myProfile  },
                              { href: '/my-bookings', icon: Ticket, label: tr.nav.myBookings  },
                            ].map(({ href, icon: Icon, label }) => (
                              <Link key={href} href={href} onClick={() => setUserMenuOpen(false)}
                                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 12, fontSize: 14, color: '#D0D8E8', textDecoration: 'none', transition: 'all 0.15s' }}
                                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                                <Icon size={15} style={{ color: '#4A5A72' }} />
                                {label}
                              </Link>
                            ))}
                          </div>

                          <div style={{ borderTop: '1px solid #111827', padding: '6px' }}>
                            <button onClick={handleLogout}
                              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 12, fontSize: 14, color: '#E05A6A', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s' }}
                              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(232,17,45,0.07)')}
                              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                              <LogOut size={15} />
                              {tr.nav.signOut}
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Link href="/login"
                    style={{ padding: '8px 18px', borderRadius: 12, fontSize: 14, fontWeight: 600, color: '#D0D8E8', textDecoration: 'none', transition: 'all 0.18s' }}
                    onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)')}
                    onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = 'transparent')}>
                    {tr.nav.signIn}
                  </Link>
                  <Link href="/login?tab=signup"
                    style={{ padding: '9px 20px', borderRadius: 12, fontSize: 14, fontWeight: 700, color: '#0A0E1A', textDecoration: 'none', background: 'linear-gradient(135deg,#D4A84C,#C9A84C)', boxShadow: '0 4px 16px rgba(201,168,76,0.3)', transition: 'all 0.18s' }}
                    onMouseEnter={e => ((e.currentTarget as HTMLElement).style.opacity = '0.9')}
                    onMouseLeave={e => ((e.currentTarget as HTMLElement).style.opacity = '1')}>
                    {tr.nav.getStarted}
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile toggle */}
            <button onClick={() => setMobileOpen(v => !v)} className="desktop-hide"
              style={{ width: 40, height: 40, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(30,45,69,0.8)', color: '#F0F2F8', cursor: 'pointer' }}>
              <style>{`@media(min-width:1024px){.desktop-hide{display:none!important;}}`}</style>
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* ── Mobile Menu ────────────────────────────── */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              style={{ overflow: 'hidden', background: 'rgba(7,10,20,0.98)', borderTop: '1px solid #1A2236' }}
              className="desktop-hide"
            >
              <div style={{ padding: '12px 20px 8px' }}>
                {NAV_LINKS.map(({ label, href, badge }, i) => (
                  <motion.div key={href} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                    <Link href={href} onClick={() => setMobileOpen(false)}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 14px', borderRadius: 14, marginBottom: 4, textDecoration: 'none', color: pathname === href ? '#C9A84C' : '#D0D8E8', background: pathname === href ? 'rgba(201,168,76,0.08)' : 'transparent', fontSize: 15, fontWeight: 600 }}>
                      {label}
                      {badge && (
                        <span style={{ fontSize: 9, fontWeight: 800, padding: '2px 7px', borderRadius: 6, background: badge === 'LIVE' ? 'rgba(76,175,80,0.15)' : 'rgba(201,168,76,0.15)', color: badge === 'LIVE' ? '#4CAF50' : '#C9A84C', border: `1px solid ${badge === 'LIVE' ? 'rgba(76,175,80,0.3)' : 'rgba(201,168,76,0.3)'}` }}>{badge}</span>
                      )}
                    </Link>
                  </motion.div>
                ))}
              </div>

              {/* Mobile user section */}
              <div style={{ padding: '12px 20px 24px', borderTop: '1px solid #111827' }}>
                {user ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 14, background: '#0E1420', border: '1px solid #1E2D45' }}>
                      <div style={{ width: 40, height: 40, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 900, background: 'rgba(201,168,76,0.15)', border: '1.5px solid rgba(201,168,76,0.4)', color: '#C9A84C' }}>{initials}</div>
                      <div>
                        <p style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 14 }}>{displayName}</p>
                        <p style={{ color: '#4A5A72', fontSize: 12 }}>{userProfile.points ?? 0} pts · ${userProfile.walletBalance?.toFixed(0) ?? 0} wallet</p>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <Link href="/profile" onClick={() => setMobileOpen(false)} style={{ padding: '11px', borderRadius: 12, textAlign: 'center', fontSize: 14, fontWeight: 600, color: '#F0F2F8', textDecoration: 'none', background: '#0E1420', border: '1px solid #1E2D45' }}>{tr.nav.myProfile}</Link>
                      <Link href="/my-bookings" onClick={() => setMobileOpen(false)} style={{ padding: '11px', borderRadius: 12, textAlign: 'center', fontSize: 14, fontWeight: 600, color: '#F0F2F8', textDecoration: 'none', background: '#0E1420', border: '1px solid #1E2D45' }}>{tr.nav.myBookings}</Link>
                    </div>
                    <button onClick={handleLogout} style={{ width: '100%', padding: '12px', borderRadius: 12, fontSize: 14, fontWeight: 600, color: '#E05A6A', background: 'rgba(232,17,45,0.07)', border: '1px solid rgba(232,17,45,0.15)', cursor: 'pointer' }}>
                      {tr.nav.signOut}
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <Link href="/login" onClick={() => setMobileOpen(false)} style={{ padding: '12px', borderRadius: 12, textAlign: 'center', fontSize: 14, fontWeight: 600, color: '#F0F2F8', textDecoration: 'none', border: '1px solid #1E2D45' }}>{tr.nav.signIn}</Link>
                    <Link href="/login?tab=signup" onClick={() => setMobileOpen(false)} style={{ padding: '12px', borderRadius: 12, textAlign: 'center', fontSize: 14, fontWeight: 700, color: '#0A0E1A', textDecoration: 'none', background: 'linear-gradient(135deg,#D4A84C,#C9A84C)' }}>{tr.nav.getStarted}</Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Pulse animation for logo */}
      <style>{`
        @keyframes headerPulse {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50%       { opacity: 0.7; transform: scale(1.08); }
        }
      `}</style>
    </>
  );
}
