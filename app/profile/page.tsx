'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  User, Star, Wallet, Bell, Globe, Shield,
  HelpCircle, LogOut, Plus, Edit2, ChevronRight,
  Plane, Ticket, MapPin, Award, Check, X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/lib/useTranslation';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import type { LangCode } from '@/lib/translations';

/* ── Membership tier ─────────────────────────────────────── */
function getTier(points: number) {
  if (points >= 2000) return { label: 'Gold Member',   color: '#C9A84C', bg: 'rgba(201,168,76,0.12)',   border: 'rgba(201,168,76,0.35)' };
  if (points >= 500)  return { label: 'Silver Member', color: '#94A3B8', bg: 'rgba(148,163,184,0.10)',  border: 'rgba(148,163,184,0.3)' };
  return               { label: 'Bronze Member',  color: '#CD7F32', bg: 'rgba(205,127,50,0.10)',   border: 'rgba(205,127,50,0.3)'  };
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '13px 16px', borderRadius: 14, outline: 'none',
  fontSize: 14, background: '#0A0E1A', border: '1px solid #1E2D45',
  color: '#F0F2F8', boxSizing: 'border-box',
};

export default function ProfilePage() {
  const router = useRouter();
  const { userProfile, setUserProfile, user, bookedFlights } = useApp();
  const [editOpen,     setEditOpen]     = useState(false);
  const [depositOpen,  setDepositOpen]  = useState(false);
  const [editName,     setEditName]     = useState(userProfile.name);
  const [editPhone,    setEditPhone]    = useState(userProfile.phone ?? '');
  const [editPassport, setEditPassport] = useState(userProfile.passportNumber ?? '');
  const [depositAmt,   setDepositAmt]   = useState('');
  const [notifs,   setNotifs]   = useState(true);
  const [langOpen, setLangOpen] = useState(false);
  const { language: langCode, setLanguage: setLangCode } = useApp();
  const tr = useTranslation();

  const LANG_OPTIONS = [
    { code: 'en'    as LangCode, label: 'English (US)', native: 'English',  flag: '🇺🇸', dir: 'ltr' },
    { code: 'en-gb' as LangCode, label: 'English (UK)', native: 'English',  flag: '🇬🇧', dir: 'ltr' },
    { code: 'tr'    as LangCode, label: 'Turkish',      native: 'Türkçe',   flag: '🇹🇷', dir: 'ltr' },
    { code: 'ar'    as LangCode, label: 'Arabic',       native: 'العربية',  flag: '🇦🇪', dir: 'rtl' },
    { code: 'fr'    as LangCode, label: 'French',       native: 'Français', flag: '🇫🇷', dir: 'ltr' },
  ];
  const currentLang = LANG_OPTIONS.find(l => l.code === langCode) ?? LANG_OPTIONS[0];

  useEffect(() => { if (!user) router.replace('/login'); }, [user, router]);
  if (!user) return null;

  const initial = (userProfile.name || userProfile.email || 'U')[0].toUpperCase();
  const tier    = getTier(userProfile.points ?? 0);
  const totalBookings = bookedFlights.length;
  const milesFlown    = bookedFlights.reduce((acc, b) => acc + (b.flight.stops === 0 ? 2400 : 1800), 0);

  const handleLogout = async () => { await signOut(auth); router.replace('/login'); };

  const handleSaveProfile = () => {
    setUserProfile({ ...userProfile, name: editName, phone: editPhone, passportNumber: editPassport });
    setEditOpen(false);
  };

  const handleDeposit = () => {
    const amt = parseFloat(depositAmt);
    if (!isNaN(amt) && amt > 0)
      setUserProfile({ ...userProfile, walletBalance: userProfile.walletBalance + amt, points: (userProfile.points ?? 0) + Math.floor(amt / 10) });
    setDepositAmt(''); setDepositOpen(false);
  };

  return (
    <div style={{ background: '#0A0E1A', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />

      {/* ── Hero banner ───────────────────────────────────────── */}
      <div style={{ background: 'linear-gradient(180deg,#080C16,#0A0E1A)', borderBottom: '1px solid #1A2236', paddingTop: 80 }}>
        <div style={{ maxWidth: 1024, margin: '0 auto', padding: '40px 24px 0' }}>

          {/* Top row: avatar + identity + tier */}
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 24, flexWrap: 'wrap', marginBottom: 32 }}>

            {/* Avatar with glow */}
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <div style={{ position: 'absolute', inset: -6, borderRadius: '50%', background: `radial-gradient(circle,${tier.color}30,transparent 70%)`, pointerEvents: 'none' }} />
              <div style={{ width: 88, height: 88, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: `linear-gradient(135deg,${tier.color}28,${tier.color}10)`, border: `2.5px solid ${tier.color}`, boxShadow: `0 0 24px ${tier.color}30`, position: 'relative' }}>
                <span style={{ fontSize: 34, fontWeight: 900, color: tier.color }}>{initial}</span>
              </div>
              {/* Online dot */}
              <div style={{ position: 'absolute', bottom: 4, right: 4, width: 14, height: 14, borderRadius: '50%', background: '#4CAF50', border: '2px solid #0A0E1A' }} />
            </div>

            {/* Name + email + tier badge */}
            <div style={{ flex: 1, paddingBottom: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 6 }}>
                <h1 style={{ color: '#F0F2F8', fontSize: 'clamp(1.4rem,4vw,2rem)', fontWeight: 900, lineHeight: 1 }}>
                  {userProfile.name || 'Traveler'}
                </h1>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700, background: tier.bg, color: tier.color, border: `1px solid ${tier.border}` }}>
                  <Award size={12} /> {tier.label}
                </span>
              </div>
              <p style={{ color: '#4A5A72', fontSize: 14 }}>{userProfile.email}</p>
            </div>

            {/* Edit profile button */}
            <button
              onClick={() => { setEditName(userProfile.name); setEditPhone(userProfile.phone ?? ''); setEditPassport(userProfile.passportNumber ?? ''); setEditOpen(true); }}
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: 'pointer', background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.25)', color: '#C9A84C', flexShrink: 0 }}
            >
              <Edit2 size={13} /> Edit Profile
            </button>
          </div>

          {/* Stats strip */}
          <div style={{ display: 'flex', borderTop: '1px solid #1A2236' }}>
            {[
              { icon: Star,    label: tr.profile.loyaltyPoints, value: (userProfile.points ?? 0).toLocaleString(), color: '#C9A84C' },
              { icon: Wallet,  label: 'Wallet Balance',  value: `$${userProfile.walletBalance.toFixed(2)}`, color: '#4CAF50' },
              { icon: Ticket,  label: 'Total Bookings',  value: String(totalBookings),                       color: '#4A8FA4' },
              { icon: MapPin,  label: 'Miles Flown',     value: milesFlown > 0 ? `${milesFlown.toLocaleString()} mi` : '—', color: '#8B5CF6' },
            ].map(({ icon: Icon, label, value, color }, i, arr) => (
              <div key={label} style={{ flex: 1, padding: '18px 20px', borderRight: i < arr.length - 1 ? '1px solid #1A2236' : undefined, textAlign: 'center' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  <Icon size={13} style={{ color }} />
                  <p style={{ color: '#4A5A72', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</p>
                </div>
                <p style={{ color, fontSize: 20, fontWeight: 900, lineHeight: 1 }}>{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main content ──────────────────────────────────────── */}
      <main style={{ flex: 1, maxWidth: 1024, margin: '0 auto', width: '100%', padding: '36px 24px 80px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 24, alignItems: 'start' }}>
          <style>{`@media(max-width:768px){.profile-grid{grid-template-columns:1fr!important}}`}</style>
          <div className="profile-grid" style={{ display: 'contents' }}>

          {/* ── LEFT SIDEBAR ──────────────────────────────────── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Wallet card */}
            <div style={{ borderRadius: 20, overflow: 'hidden', background: 'linear-gradient(135deg,#0E1828,#0C1520)', border: '1px solid #1E2D45', position: 'relative' }}>
              {/* Gold top bar */}
              <div style={{ height: 3, background: 'linear-gradient(90deg,transparent,#C9A84C,transparent)' }} />
              {/* Glow orb */}
              <div style={{ position: 'absolute', top: -20, right: -20, width: 120, height: 120, borderRadius: '50%', background: '#C9A84C', opacity: 0.05, filter: 'blur(40px)', pointerEvents: 'none' }} />

              <div style={{ padding: '20px 20px 22px', position: 'relative' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(201,168,76,0.12)', border: '1px solid rgba(201,168,76,0.25)' }}>
                      <Wallet size={15} style={{ color: '#C9A84C' }} />
                    </div>
                    <p style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 14 }}>{tr.profile.wallet}</p>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 20, background: 'rgba(76,175,80,0.12)', color: '#4CAF50', border: '1px solid rgba(76,175,80,0.25)' }}>Active</span>
                </div>

                <p style={{ color: '#4A5A72', fontSize: 11, marginBottom: 4 }}>Available Balance</p>
                <p style={{ color: '#C9A84C', fontSize: 32, fontWeight: 900, lineHeight: 1, marginBottom: 16 }}>
                  ${userProfile.walletBalance.toFixed(2)}
                </p>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', borderRadius: 10, background: 'rgba(201,168,76,0.05)', border: '1px solid rgba(201,168,76,0.12)', marginBottom: 16 }}>
                  <Star size={11} fill="#C9A84C" style={{ color: '#C9A84C' }} />
                  <span style={{ color: '#8A9BB8', fontSize: 12 }}>Earn <span style={{ color: '#C9A84C', fontWeight: 700 }}>1 pt</span> per $10 added</span>
                </div>

                <button onClick={() => setDepositOpen(true)}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '11px 0', borderRadius: 13, fontSize: 13, fontWeight: 700, cursor: 'pointer', background: 'linear-gradient(135deg,#D4A84C,#C9A84C)', color: '#0A0E1A', border: 'none', boxShadow: '0 4px 16px rgba(201,168,76,0.25)' }}>
                  <Plus size={14} /> {tr.profile.addFunds}
                </button>
              </div>
            </div>

            {/* Quick links */}
            <div style={{ borderRadius: 20, overflow: 'hidden', background: '#0E1420', border: '1px solid #1A2236' }}>
              {[
                { icon: Ticket,     label: tr.profile.myBookings,   sub: `${totalBookings} trip${totalBookings !== 1 ? 's' : ''}`, href: '/my-bookings', color: '#4A8FA4' },
                { icon: Plane,      label: 'Find Flights',  sub: 'Search & book',    href: '/flights',     color: '#C9A84C'  },
                { icon: HelpCircle, label: 'Help & Support',sub: 'Get assistance',   href: '#',            color: '#8B5CF6'  },
              ].map(({ icon: Icon, label, sub, href, color }, i, arr) => (
                <a key={label} href={href}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', textDecoration: 'none', borderBottom: i < arr.length - 1 ? '1px solid #141C2A' : undefined, transition: 'background 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#111827')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <div style={{ width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, background: `${color}14`, border: `1px solid ${color}28` }}>
                    <Icon size={15} style={{ color }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ color: '#F0F2F8', fontSize: 13, fontWeight: 600, lineHeight: 1 }}>{label}</p>
                    <p style={{ color: '#4A5A72', fontSize: 11, marginTop: 3 }}>{sub}</p>
                  </div>
                  <ChevronRight size={14} style={{ color: '#2A3A55', flexShrink: 0 }} />
                </a>
              ))}
            </div>

            {/* Sign out */}
            <button onClick={handleLogout}
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '13px 0', borderRadius: 16, fontSize: 14, fontWeight: 700, cursor: 'pointer', background: 'rgba(232,17,45,0.06)', border: '1px solid rgba(232,17,45,0.2)', color: '#E8112D' }}>
              <LogOut size={15} /> Sign Out
            </button>
          </div>

          {/* ── RIGHT MAIN ────────────────────────────────────── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Account details */}
            <div style={{ borderRadius: 20, background: '#0E1420', border: '1px solid #1A2236', overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', borderBottom: '1px solid #141C2A' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.2)' }}>
                    <User size={14} style={{ color: '#C9A84C' }} />
                  </div>
                  <h3 style={{ color: '#F0F2F8', fontWeight: 800, fontSize: 15 }}>Account Details</h3>
                </div>
                <button onClick={() => { setEditName(userProfile.name); setEditPhone(userProfile.phone ?? ''); setEditPassport(userProfile.passportNumber ?? ''); setEditOpen(true); }}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 10, fontSize: 12, fontWeight: 700, cursor: 'pointer', background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)', color: '#C9A84C' }}>
                  <Edit2 size={11} /> Edit
                </button>
              </div>
              <div style={{ padding: '20px 24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {[
                  { label: 'Full Name',     value: userProfile.name || '—'                  },
                  { label: 'Email Address', value: userProfile.email                         },
                  { label: 'Phone Number',  value: userProfile.phone || 'Not set'            },
                  { label: 'Passport No.',  value: userProfile.passportNumber || 'Not set'   },
                  { label: 'Last Airline',  value: userProfile.lastAirline || '—'            },
                  { label: 'Member Since',  value: 'April 2026'                              },
                ].map(({ label, value }) => (
                  <div key={label} style={{ padding: '13px 16px', borderRadius: 14, background: '#0A0E1A', border: '1px solid #141C2A' }}>
                    <p style={{ color: '#4A5A72', fontSize: 11, marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>{label}</p>
                    <p style={{ color: '#F0F2F8', fontSize: 14, fontWeight: 600 }}>{value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Loyalty & tier progress */}
            <div style={{ borderRadius: 20, background: '#0E1420', border: '1px solid #1A2236', overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '20px 24px', borderBottom: '1px solid #141C2A' }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${tier.bg}`, border: `1px solid ${tier.border}` }}>
                  <Award size={14} style={{ color: tier.color }} />
                </div>
                <h3 style={{ color: '#F0F2F8', fontWeight: 800, fontSize: 15 }}>Loyalty & Rewards</h3>
              </div>
              <div style={{ padding: '20px 24px' }}>
                {/* Stats row */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 24 }}>
                  {[
                    { label: tr.profile.loyaltyPoints, value: (userProfile.points ?? 0).toLocaleString(), color: '#C9A84C', icon: Star  },
                    { label: 'Bookings',        value: String(totalBookings),                      color: '#4A8FA4', icon: Ticket },
                    { label: 'Miles Flown',     value: milesFlown > 0 ? `${(milesFlown/1000).toFixed(1)}k` : '0', color: '#8B5CF6', icon: Plane },
                  ].map(({ label, value, color, icon: Icon }) => (
                    <div key={label} style={{ padding: '16px', borderRadius: 16, background: '#0A0E1A', border: '1px solid #141C2A', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: 10, background: `${color}14`, border: `1px solid ${color}28`, marginBottom: 10 }}>
                        <Icon size={15} style={{ color }} />
                      </div>
                      <p style={{ color, fontSize: 22, fontWeight: 900, lineHeight: 1 }}>{value}</p>
                      <p style={{ color: '#4A5A72', fontSize: 11, marginTop: 5 }}>{label}</p>
                    </div>
                  ))}
                </div>

                {/* Tier progress */}
                <div style={{ padding: '16px 18px', borderRadius: 16, background: '#0A0E1A', border: `1px solid ${tier.border}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ color: tier.color, fontWeight: 700, fontSize: 14 }}>{tier.label}</span>
                    </div>
                    <span style={{ color: '#4A5A72', fontSize: 12 }}>
                      {(userProfile.points ?? 0) < 500
                        ? `${500 - (userProfile.points ?? 0)} pts to Silver`
                        : (userProfile.points ?? 0) < 2000
                        ? `${2000 - (userProfile.points ?? 0)} pts to Gold`
                        : 'Max tier reached ✓'}
                    </span>
                  </div>
                  {/* Progress bar */}
                  <div style={{ height: 6, borderRadius: 999, background: '#1A2236', overflow: 'hidden' }}>
                    <div style={{ height: '100%', borderRadius: 999, background: `linear-gradient(90deg,${tier.color},${tier.color}88)`, width: `${Math.min(100, ((userProfile.points ?? 0) / 2000) * 100)}%`, transition: 'width 0.6s ease' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                    <span style={{ color: '#3A4A62', fontSize: 10 }}>Bronze</span>
                    <span style={{ color: '#3A4A62', fontSize: 10 }}>Silver (500)</span>
                    <span style={{ color: '#3A4A62', fontSize: 10 }}>Gold (2,000)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Preferences */}
            <div style={{ borderRadius: 20, background: '#0E1420', border: '1px solid #1A2236', overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '20px 24px', borderBottom: '1px solid #141C2A' }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(74,143,164,0.1)', border: '1px solid rgba(74,143,164,0.2)' }}>
                  <Globe size={14} style={{ color: '#4A8FA4' }} />
                </div>
                <h3 style={{ color: '#F0F2F8', fontWeight: 800, fontSize: 15 }}>Preferences</h3>
              </div>
              <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                {/* Push Notifications */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 14px', borderRadius: 14, background: '#0A0E1A', border: '1px solid #141C2A' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, background: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.2)' }}>
                    <Bell size={15} style={{ color: '#C9A84C' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ color: '#F0F2F8', fontSize: 14, fontWeight: 600, lineHeight: 1 }}>{tr.profile.notifications}</p>
                    <p style={{ color: '#4A5A72', fontSize: 12, marginTop: 4 }}>{tr.profile.notifSub}</p>
                  </div>
                  <button onClick={() => setNotifs(v => !v)} style={{ width: 44, height: 24, borderRadius: 999, position: 'relative', flexShrink: 0, cursor: 'pointer', background: notifs ? '#C9A84C' : '#1A2236', border: 'none', transition: 'background 0.2s' }}>
                    <div style={{ width: 16, height: 16, borderRadius: '50%', background: '#fff', position: 'absolute', top: 4, left: notifs ? 24 : 4, transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.3)' }} />
                  </button>
                </div>

                {/* Language — clickable */}
                <button onClick={() => setLangOpen(true)}
                  style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 14px', borderRadius: 14, background: '#0A0E1A', border: '1px solid #141C2A', width: '100%', cursor: 'pointer', textAlign: 'left' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, background: 'rgba(74,143,164,0.1)', border: '1px solid rgba(74,143,164,0.2)' }}>
                    <Globe size={15} style={{ color: '#4A8FA4' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ color: '#F0F2F8', fontSize: 14, fontWeight: 600, lineHeight: 1 }}>{tr.profile.language}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 4 }}>
                      <span style={{ fontSize: 13 }}>{currentLang.flag}</span>
                      <p style={{ color: '#4A5A72', fontSize: 12 }}>{currentLang.label}</p>
                    </div>
                  </div>
                  <ChevronRight size={15} style={{ color: '#2A3A55', flexShrink: 0 }} />
                </button>

                {/* Privacy & Security */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 14px', borderRadius: 14, background: '#0A0E1A', border: '1px solid #141C2A' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)' }}>
                    <Shield size={15} style={{ color: '#8B5CF6' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ color: '#F0F2F8', fontSize: 14, fontWeight: 600, lineHeight: 1 }}>{tr.profile.privacy}</p>
                    <p style={{ color: '#4A5A72', fontSize: 12, marginTop: 4 }}>{tr.profile.privacySub}</p>
                  </div>
                  <ChevronRight size={15} style={{ color: '#2A3A55', flexShrink: 0 }} />
                </div>
              </div>
            </div>

          </div>
          </div>
        </div>
      </main>

      {/* ── Edit profile modal ──────────────────────────────── */}
      <AnimatePresence>
        {editOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)' }}
            onClick={e => { if (e.target === e.currentTarget) setEditOpen(false); }}>
            <motion.div initial={{ scale: 0.93, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.93, opacity: 0 }}
              style={{ width: '100%', maxWidth: 460, borderRadius: 24, background: '#0E1420', border: '1px solid #1E2D45', overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,0.5)' }}>

              {/* Modal header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', borderBottom: '1px solid #141C2A' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.2)' }}>
                    <Edit2 size={14} style={{ color: '#C9A84C' }} />
                  </div>
                  <h3 style={{ color: '#F0F2F8', fontWeight: 800, fontSize: 16 }}>{tr.profile.editProfile}</h3>
                </div>
                <button onClick={() => setEditOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4A5A72', padding: 4 }}>
                  <X size={18} />
                </button>
              </div>

              <div style={{ padding: '24px' }}>
                {[
                  { label: 'Display Name',  value: editName,     onChange: setEditName,     placeholder: 'Your full name',    type: 'text'  },
                  { label: 'Phone Number',  value: editPhone,    onChange: setEditPhone,    placeholder: '+1 (555) 000-0000', type: 'tel'   },
                  { label: 'Passport No.',  value: editPassport, onChange: setEditPassport, placeholder: 'AB1234567',         type: 'text'  },
                ].map(({ label, value, onChange, placeholder, type }) => (
                  <div key={label} style={{ marginBottom: 16 }}>
                    <label style={{ display: 'block', color: '#6A7D99', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>{label}</label>
                    <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={inputStyle} />
                  </div>
                ))}

                <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                  <button onClick={() => setEditOpen(false)}
                    style={{ flex: 1, padding: '13px 0', borderRadius: 14, fontSize: 14, fontWeight: 600, cursor: 'pointer', background: '#0A0E1A', border: '1px solid #1E2D45', color: '#6A7D99' }}>
                    Cancel
                  </button>
                  <button onClick={handleSaveProfile}
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '13px 0', borderRadius: 14, fontSize: 14, fontWeight: 700, cursor: 'pointer', background: 'linear-gradient(135deg,#D4A84C,#C9A84C)', color: '#0A0E1A', border: 'none', boxShadow: '0 4px 16px rgba(201,168,76,0.3)' }}>
                    <Check size={15} /> Save Changes
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Add funds modal ─────────────────────────────────── */}
      <AnimatePresence>
        {depositOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)' }}
            onClick={e => { if (e.target === e.currentTarget) setDepositOpen(false); }}>
            <motion.div initial={{ scale: 0.93, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.93, opacity: 0 }}
              style={{ width: '100%', maxWidth: 440, borderRadius: 24, background: '#0E1420', border: '1px solid #1E2D45', overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,0.5)' }}>

              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', borderBottom: '1px solid #141C2A' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.2)' }}>
                    <Plus size={14} style={{ color: '#C9A84C' }} />
                  </div>
                  <h3 style={{ color: '#F0F2F8', fontWeight: 800, fontSize: 16 }}>{tr.profile.addFunds}</h3>
                </div>
                <button onClick={() => setDepositOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4A5A72', padding: 4 }}>
                  <X size={18} />
                </button>
              </div>

              <div style={{ padding: '24px' }}>
                {/* Bonus note */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 12, background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.15)', marginBottom: 20 }}>
                  <Star size={12} fill="#C9A84C" style={{ color: '#C9A84C', flexShrink: 0 }} />
                  <p style={{ color: '#8A9BB8', fontSize: 12 }}>Earn <span style={{ color: '#C9A84C', fontWeight: 700 }}>1 loyalty point</span> for every $10 added</p>
                </div>

                {/* Quick amounts */}
                <p style={{ color: '#4A5A72', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Quick Select</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginBottom: 20 }}>
                  {[50, 100, 250, 500].map(amt => (
                    <button key={amt} onClick={() => setDepositAmt(String(amt))}
                      style={{ padding: '10px 0', borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: 'pointer', background: depositAmt === String(amt) ? 'rgba(201,168,76,0.12)' : '#0A0E1A', border: `1px solid ${depositAmt === String(amt) ? 'rgba(201,168,76,0.4)' : '#1E2D45'}`, color: depositAmt === String(amt) ? '#C9A84C' : '#6A7D99' }}>
                      ${amt}
                    </button>
                  ))}
                </div>

                {/* Custom amount */}
                <label style={{ display: 'block', color: '#6A7D99', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Custom Amount (USD)</label>
                <input type="number" value={depositAmt} onChange={e => setDepositAmt(e.target.value)} placeholder="Enter amount" style={{ ...inputStyle, marginBottom: 20 }} />

                <div style={{ display: 'flex', gap: 12 }}>
                  <button onClick={() => { setDepositAmt(''); setDepositOpen(false); }}
                    style={{ flex: 1, padding: '13px 0', borderRadius: 14, fontSize: 14, fontWeight: 600, cursor: 'pointer', background: '#0A0E1A', border: '1px solid #1E2D45', color: '#6A7D99' }}>
                    Cancel
                  </button>
                  <button onClick={handleDeposit}
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '13px 0', borderRadius: 14, fontSize: 14, fontWeight: 700, cursor: 'pointer', background: 'linear-gradient(135deg,#D4A84C,#C9A84C)', color: '#0A0E1A', border: 'none', boxShadow: '0 4px 16px rgba(201,168,76,0.3)' }}>
                    <Plus size={15} /> Add ${depositAmt || '0'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Language picker modal ────────────────────────────── */}
      <AnimatePresence>
        {langOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)' }}
            onClick={e => { if (e.target === e.currentTarget) setLangOpen(false); }}>
            <motion.div initial={{ scale: 0.93, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.93, opacity: 0 }}
              style={{ width: '100%', maxWidth: 400, borderRadius: 24, background: '#0E1420', border: '1px solid #1E2D45', overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,0.5)' }}>

              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', borderBottom: '1px solid #141C2A' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(74,143,164,0.1)', border: '1px solid rgba(74,143,164,0.2)' }}>
                    <Globe size={16} style={{ color: '#4A8FA4' }} />
                  </div>
                  <h3 style={{ color: '#F0F2F8', fontWeight: 800, fontSize: 16 }}>{tr.profile.selectLang}</h3>
                </div>
                <button onClick={() => setLangOpen(false)}
                  style={{ width: 30, height: 30, borderRadius: '50%', background: '#141C2A', border: '1px solid #1E2D45', color: '#4A5A72', fontSize: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  ×
                </button>
              </div>

              {/* Language options */}
              <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {LANG_OPTIONS.map(lang => {
                  const active = langCode === lang.code;
                  return (
                    <motion.button
                      key={lang.code}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => { setLangCode(lang.code); setLangOpen(false); }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 14,
                        padding: '14px 16px', borderRadius: 14, cursor: 'pointer', textAlign: 'left',
                        background: active ? 'rgba(201,168,76,0.07)' : '#0A0E1A',
                        border: `1.5px solid ${active ? 'rgba(201,168,76,0.45)' : '#1A2236'}`,
                        transition: 'border-color 0.15s, background 0.15s',
                      }}>
                      <span style={{ fontSize: 26, lineHeight: 1 }}>{lang.flag}</span>
                      <div style={{ flex: 1 }}>
                        <p style={{ color: active ? '#C9A84C' : '#F0F2F8', fontWeight: 700, fontSize: 14, lineHeight: 1 }}>{lang.label}</p>
                        <p style={{ color: '#4A5A72', fontSize: 12, marginTop: 3, direction: lang.dir as 'ltr' | 'rtl' }}>{lang.native}</p>
                      </div>
                      {active && (
                        <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#C9A84C', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <span style={{ color: '#0A0E1A', fontSize: 11, fontWeight: 900 }}>✓</span>
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>

              <div style={{ padding: '0 20px 20px' }}>
                <p style={{ color: '#3A4A62', fontSize: 12, textAlign: 'center' }}>{tr.profile.moreLangs}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
