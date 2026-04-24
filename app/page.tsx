'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Plane, Star, Mail, CheckCircle, Zap, Calendar, Tag, Clock, Search, Ticket, MapPin, Globe, Banknote, Thermometer, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SearchForm from '@/components/ui/SearchForm';
import { generateDeals } from '@/lib/flightData';
import { FlightDeal } from '@/lib/types';
import { useTranslation } from '@/lib/useTranslation';

/* ─── Data ──────────────────────────────────────────────────────── */

const DESTINATIONS = [
  {
    city: 'Dubai', country: 'UAE', code: 'DXB', emoji: '🇦🇪', price: 299, airport: 'Dubai Intl',
    photo: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&q=85&auto=format&fit=crop',
    tagline: 'City of Gold', flightTime: '7h 20m', trending: true, hot: false,
    language: 'Arabic', currency: 'AED (د.إ)', climate: 'Desert · Sunny', bestTime: 'Nov – Mar',
    attractions: ['Burj Khalifa', 'Palm Jumeirah', 'Dubai Mall'],
    desc: 'A dazzling metropolis of record-breaking skyscrapers, luxury shopping, and golden desert adventures on the Persian Gulf.',
  },
  {
    city: 'Tokyo', country: 'Japan', code: 'NRT', emoji: '🇯🇵', price: 649, airport: 'Narita International',
    photo: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1200&q=85&auto=format&fit=crop',
    tagline: 'Land of the Rising Sun', flightTime: '11h 30m', trending: false, hot: false,
    language: 'Japanese', currency: 'JPY (¥)', climate: 'Temperate · 4 Seasons', bestTime: 'Mar – May',
    attractions: ['Shibuya Crossing', 'Senso-ji Temple', 'Mount Fuji'],
    desc: 'Tokyo blends ultra-modern tech with ancient tradition — neon-lit streets, cherry blossoms, world-class sushi, and Shinto shrines.',
  },
  {
    city: 'Paris', country: 'France', code: 'CDG', emoji: '🇫🇷', price: 389, airport: 'Charles de Gaulle',
    photo: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200&q=85&auto=format&fit=crop',
    tagline: 'The City of Light', flightTime: '4h 10m', trending: true, hot: true,
    language: 'French', currency: 'EUR (€)', climate: 'Oceanic · Mild', bestTime: 'Apr – Jun',
    attractions: ['Eiffel Tower', 'The Louvre', 'Notre-Dame'],
    desc: 'The world\'s most romantic city — Haussmann boulevards, haute cuisine, world-class museums, and that effortless French art de vivre.',
  },
  {
    city: 'Istanbul', country: 'Turkey', code: 'IST', emoji: '🇹🇷', price: 219, airport: 'Istanbul Airport',
    photo: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=1200&q=85&auto=format&fit=crop',
    tagline: 'Where East Meets West', flightTime: '3h 45m', trending: false, hot: true,
    language: 'Turkish', currency: 'TRY (₺)', climate: 'Mediterranean · Warm', bestTime: 'Apr – May',
    attractions: ['Hagia Sophia', 'Grand Bazaar', 'Bosphorus Strait'],
    desc: 'Straddling two continents, Istanbul is a living tapestry of Byzantine domes, Ottoman palaces, and vibrant bazaars.',
  },
  {
    city: 'Singapore', country: 'Singapore', code: 'SIN', emoji: '🇸🇬', price: 549, airport: 'Changi Airport',
    photo: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=1200&q=85&auto=format&fit=crop',
    tagline: 'The Lion City', flightTime: '12h 55m', trending: false, hot: false,
    language: 'English', currency: 'SGD (S$)', climate: 'Tropical · Humid', bestTime: 'Feb – Apr',
    attractions: ['Marina Bay Sands', 'Gardens by the Bay', 'Sentosa Island'],
    desc: 'A futuristic garden city where gleaming supertrees coexist with hawker centres, colonial heritage, and world-class aviation.',
  },
  {
    city: 'London', country: 'UK', code: 'LHR', emoji: '🇬🇧', price: 349, airport: 'Heathrow',
    photo: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=1200&q=85&auto=format&fit=crop',
    tagline: 'The Capital of Cool', flightTime: '4h 30m', trending: true, hot: false,
    language: 'English', currency: 'GBP (£)', climate: 'Oceanic · Cool', bestTime: 'Jun – Aug',
    attractions: ['Tower Bridge', 'British Museum', 'Buckingham Palace'],
    desc: 'From the West End stage to East End street art, London\'s energy is electric — royalty, rebellion, and remarkable history at every corner.',
  },
];

const AIRLINES = [
  { name: 'Emirates',           code: 'EK', color: '#E8002D', hub: 'Dubai',       routes: 150, rating: 4.9, region: 'Middle East', tag: 'Top Rated',   tagline: 'Fly Better',           logo: 'https://www.gstatic.com/flights/airline_logos/70px/EK.png',  perks: ['A380 Fleet', 'Free Lounge', 'Extra Baggage']    },
  { name: 'Qatar Airways',      code: 'QR', color: '#8D0034', hub: 'Doha',        routes: 160, rating: 4.8, region: 'Middle East', tag: 'Best Value',  tagline: 'Going Places Together', logo: 'https://www.gstatic.com/flights/airline_logos/70px/QR.png',  perks: ['Skytrax 5★', 'Lie-Flat Beds', 'Oryx IFE']      },
  { name: 'Turkish Airlines',   code: 'TK', color: '#C8102E', hub: 'Istanbul',    routes: 340, rating: 4.6, region: 'Europe',      tag: 'Most Routes', tagline: 'Widen Your World',     logo: 'https://www.gstatic.com/flights/airline_logos/70px/TK.png',  perks: ['340+ Routes', 'Chef On Board', 'Miles&Smiles']  },
  { name: 'Lufthansa',          code: 'LH', color: '#1A6DB5', hub: 'Frankfurt',   routes: 220, rating: 4.5, region: 'Europe',      tag: null,          tagline: 'Nonstop You',          logo: 'https://www.gstatic.com/flights/airline_logos/70px/LH.png',  perks: ['Star Alliance', 'HON Circle', 'Award Miles']    },
  { name: 'British Airways',    code: 'BA', color: '#2B5EAC', hub: 'London',      routes: 180, rating: 4.4, region: 'Europe',      tag: null,          tagline: 'To Fly. To Serve.',    logo: 'https://www.gstatic.com/flights/airline_logos/70px/BA.png',  perks: ['Executive Club', 'Avios Points', 'Oneworld']    },
  { name: 'Air France',         code: 'AF', color: '#1E4D9B', hub: 'Paris',       routes: 200, rating: 4.5, region: 'Europe',      tag: null,          tagline: 'France is in the Air', logo: 'https://www.gstatic.com/flights/airline_logos/70px/AF.png',  perks: ['SkyTeam', 'CDG Lounge', 'Flying Blue']          },
  { name: 'Singapore Airlines', code: 'SQ', color: '#F0A500', hub: 'Singapore',   routes: 130, rating: 4.9, region: 'Asia',        tag: 'Top Rated',   tagline: 'A Great Way to Fly',   logo: 'https://www.gstatic.com/flights/airline_logos/70px/SQ.png',  perks: ["World's Best", 'KrisFlyer Miles', 'Suites']     },
  { name: 'Etihad Airways',     code: 'EY', color: '#B5924C', hub: 'Abu Dhabi',   routes: 120, rating: 4.7, region: 'Middle East', tag: null,          tagline: 'From Abu Dhabi',       logo: 'https://www.gstatic.com/flights/airline_logos/70px/EY.png',  perks: ['The Residence', 'Guest Miles', 'Etihad Guest']  },
];

const STATS = [
  { value: '500+', label: 'Destinations'    },
  { value: '200+', label: 'Airline Partners'},
  { value: '2M+',  label: 'Happy Travelers' },
  { value: '99%',  label: 'On-time Delivery'},
];

/* ─── Section wrapper ───────────────────────────────────────────── */

function Section({
  id, bg = '#07090F', border = '#16202E', children,
}: { id?: string; bg?: string; border?: string; children: React.ReactNode }) {
  return (
    <section
      id={id}
      style={{ background: bg, borderTop: `1px solid ${border}`, paddingTop: 112, paddingBottom: 112 }}
    >
      {/* Gold glow line */}
      <div style={{
        height: 1,
        background: 'linear-gradient(90deg,transparent,rgba(201,168,76,.35) 40%,rgba(201,168,76,.35) 60%,transparent)',
        marginBottom: 72,
      }} />
      <div style={{ maxWidth: 1152, margin: '0 auto', paddingLeft: 24, paddingRight: 24 }}>
        {children}
      </div>
    </section>
  );
}

/* ─── Section heading ───────────────────────────────────────────── */

function SectionHeading({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <div style={{ textAlign: 'center', marginBottom: 64 }}>
      <p style={{ color: '#C9A84C', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: 14 }}>
        {eyebrow}
      </p>
      <h2 style={{ color: '#F0F2F8', fontSize: 'clamp(1.8rem,4vw,3rem)', fontWeight: 900, lineHeight: 1.1, marginBottom: 18 }}>
        {title}
      </h2>
      {subtitle && (
        <p style={{ color: '#8A9BB8', fontSize: 16, lineHeight: 1.7, maxWidth: 520, margin: '0 auto' }}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

/* ─── Countdown hook ─────────────────────────────────────────────── */

function useCountdown(expiresAt: number) {
  const [secs, setSecs] = useState(0);
  useEffect(() => {
    setSecs(Math.max(0, Math.floor((expiresAt - Date.now()) / 1000)));
    const id = setInterval(() => setSecs(v => Math.max(0, v - 1)), 1000);
    return () => clearInterval(id);
  }, [expiresAt]);
  const h = Math.floor(secs / 3600).toString().padStart(2, '0');
  const m = Math.floor((secs % 3600) / 60).toString().padStart(2, '0');
  const s = (secs % 60).toString().padStart(2, '0');
  return { h, m, s, expired: secs === 0 };
}

/* ─── Featured deal card ─────────────────────────────────────────── */

function FeaturedDealCard({ deal }: { deal: FlightDeal }) {
  const { h, m, s, expired } = useCountdown(deal.expiresAt);
  const discount = Math.round((1 - deal.discountedPrice / deal.originalPrice) * 100);
  const saved = deal.originalPrice - deal.discountedPrice;

  return (
    <motion.div
      whileHover={expired ? {} : { y: -3 }}
      style={{
        borderRadius: 24, overflow: 'hidden', marginBottom: 24,
        background: 'linear-gradient(135deg,#0E1828,#121E2C)',
        border: `1.5px solid ${expired ? '#1A2236' : deal.airlineColor + '50'}`,
        boxShadow: expired ? 'none' : `0 8px 40px ${deal.airlineColor}18`,
        opacity: expired ? 0.5 : 1,
        position: 'relative',
      }}
    >
      {/* Airline color top bar */}
      <div style={{ height: 3, background: expired ? '#1A2236' : `linear-gradient(90deg,${deal.airlineColor},${deal.airlineColor}55)` }} />

      {/* Glow orb */}
      {!expired && <div style={{ position: 'absolute', top: -40, right: -40, width: 220, height: 220, borderRadius: '50%', background: deal.airlineColor, opacity: 0.06, filter: 'blur(60px)', pointerEvents: 'none' }} />}

      <div style={{ padding: '28px 32px', display: 'flex', alignItems: 'center', gap: 32, flexWrap: 'wrap', position: 'relative' }}>

        {/* Left: airline + tags */}
        <div style={{ minWidth: 160 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <div style={{ width: 44, height: 44, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 900, flexShrink: 0, background: deal.airlineColor + '22', color: deal.airlineColor, border: `1.5px solid ${deal.airlineColor}50` }}>
              {deal.airline.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 15, lineHeight: 1 }}>{deal.airline}</p>
              <p style={{ color: '#6A7D99', fontSize: 12, marginTop: 3 }}>Round trip · Direct</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 9px', borderRadius: 20, background: 'rgba(255,90,90,0.12)', color: '#FF6B6B', border: '1px solid rgba(255,90,90,0.25)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Zap size={9} /> {deal.dealTag}
            </span>
            <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 9px', borderRadius: 20, background: 'rgba(201,168,76,0.1)', color: '#C9A84C', border: '1px solid rgba(201,168,76,0.25)' }}>
              ★ Deal of the Day
            </span>
          </div>
        </div>

        {/* Center: route */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 20, justifyContent: 'center', minWidth: 200 }}>
          <div style={{ textAlign: 'center' }}>
            <p style={{ color: '#F0F2F8', fontSize: 36, fontWeight: 900, lineHeight: 1 }}>{deal.fromCode}</p>
            <p style={{ color: '#6A7D99', fontSize: 12, marginTop: 4 }}>{deal.fromCity}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flex: 1 }}>
            <p style={{ color: '#4A5A72', fontSize: 11 }}>{deal.duration}</p>
            <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg,#1E2D45,#2A3A55)' }} />
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(74,143,164,0.12)', border: '1px solid rgba(74,143,164,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Plane size={12} style={{ color: '#4A8FA4' }} />
              </div>
              <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg,#2A3A55,#1E2D45)' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Calendar size={10} style={{ color: '#4A5A72' }} />
              <p style={{ color: '#4A5A72', fontSize: 11 }}>Dep. {deal.departureDate}</p>
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ color: '#F0F2F8', fontSize: 36, fontWeight: 900, lineHeight: 1 }}>{deal.toCode}</p>
            <p style={{ color: '#6A7D99', fontSize: 12, marginTop: 4 }}>{deal.toCity}</p>
          </div>
        </div>

        {/* Right: price + timer + CTA */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12, minWidth: 160 }}>
          {/* Countdown */}
          <div style={{ textAlign: 'right' }}>
            <p style={{ color: '#4A5A72', fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>Expires in</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {[h, m, s].map((unit, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div style={{ background: '#0A0E1A', border: '1px solid #1E2D45', borderRadius: 8, padding: '6px 10px', minWidth: 36, textAlign: 'center' }}>
                    <p style={{ color: expired ? '#4A5A72' : '#F0F2F8', fontSize: 18, fontWeight: 900, lineHeight: 1, fontFamily: 'monospace' }}>{unit}</p>
                    <p style={{ color: '#3A4A62', fontSize: 9, marginTop: 2 }}>{['HRS','MIN','SEC'][i]}</p>
                  </div>
                  {i < 2 && <span style={{ color: '#2A3A55', fontWeight: 700, fontSize: 16 }}>:</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Price */}
          <div style={{ textAlign: 'right' }}>
            <p style={{ color: '#4A5A72', fontSize: 12, textDecoration: 'line-through' }}>${deal.originalPrice}</p>
            <p style={{ color: '#C9A84C', fontSize: 32, fontWeight: 900, lineHeight: 1 }}>${deal.discountedPrice}</p>
            <p style={{ color: '#4CAF50', fontSize: 12, fontWeight: 600, marginTop: 2 }}>Save ${saved} · {discount}% off</p>
          </div>

          <Link href={`/flights?to=${deal.toCode}&toCity=${deal.toCity}`}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '13px 24px', borderRadius: 14, fontWeight: 700, fontSize: 14, textDecoration: 'none', background: expired ? '#1A2236' : 'linear-gradient(135deg,#D4A84C,#C9A84C)', color: expired ? '#6A7D99' : '#0A0E1A', boxShadow: expired ? 'none' : '0 4px 20px rgba(201,168,76,0.35)', whiteSpace: 'nowrap' }}>
            {expired ? 'Deal Ended' : <><Zap size={14} /> Grab This Deal</>}
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Deal card ─────────────────────────────────────────────────── */

function DealCard({ deal }: { deal: FlightDeal }) {
  const { h, m, s, expired } = useCountdown(deal.expiresAt);
  const discount = Math.round((1 - deal.discountedPrice / deal.originalPrice) * 100);
  const saved = deal.originalPrice - deal.discountedPrice;

  const tagColor = deal.dealTag === 'Last Minute'
    ? { bg: 'rgba(255,90,90,0.1)', color: '#FF6B6B', border: 'rgba(255,90,90,0.25)' }
    : deal.dealTag === 'Flash Sale'
    ? { bg: 'rgba(255,150,50,0.1)', color: '#FF9632', border: 'rgba(255,150,50,0.25)' }
    : deal.dealTag === 'Limited Seats'
    ? { bg: 'rgba(139,92,246,0.1)', color: '#8B5CF6', border: 'rgba(139,92,246,0.25)' }
    : { bg: 'rgba(74,143,164,0.1)', color: '#4A8FA4', border: 'rgba(74,143,164,0.25)' };

  return (
    <motion.div
      whileHover={expired ? {} : { y: -5 }}
      style={{
        borderRadius: 20, overflow: 'hidden', display: 'flex', flexDirection: 'column',
        background: 'linear-gradient(160deg,#0E1828,#0B1220)',
        border: `1px solid ${expired ? '#1A2236' : '#1E2D45'}`,
        boxShadow: '0 4px 24px rgba(0,0,0,0.25)',
        opacity: expired ? 0.5 : 1,
        transition: 'border-color 0.2s, box-shadow 0.2s',
      }}
      onHoverStart={e => { if (!expired) (e.target as HTMLElement).closest?.('[data-deal]')?.setAttribute('style', `border-color:${deal.airlineColor}40`) }}
    >
      {/* Airline color top bar */}
      <div style={{ height: 3, background: expired ? '#1A2236' : `linear-gradient(90deg,${deal.airlineColor},${deal.airlineColor}44)` }} />

      <div style={{ padding: '20px 20px 22px', display: 'flex', flexDirection: 'column', flex: 1 }}>

        {/* Header: airline badge + deal tag */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 900, flexShrink: 0, background: deal.airlineColor + '20', color: deal.airlineColor, border: `1px solid ${deal.airlineColor}40` }}>
              {deal.airline.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 13, lineHeight: 1 }}>{deal.airline}</p>
              <p style={{ color: '#4A5A72', fontSize: 11, marginTop: 3 }}>{deal.duration} · Direct</p>
            </div>
          </div>
          <span style={{ fontSize: 10, fontWeight: 700, padding: '4px 9px', borderRadius: 20, background: tagColor.bg, color: tagColor.color, border: `1px solid ${tagColor.border}`, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
            <Tag size={8} /> {deal.dealTag}
          </span>
        </div>

        {/* Route */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, padding: '14px 0', borderTop: '1px solid #1A2236', borderBottom: '1px solid #1A2236' }}>
          <div style={{ textAlign: 'center', flex: 1 }}>
            <p style={{ color: '#F0F2F8', fontSize: 26, fontWeight: 900, lineHeight: 1 }}>{deal.fromCode}</p>
            <p style={{ color: '#6A7D99', fontSize: 11, marginTop: 3 }}>{deal.fromCity}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, flexShrink: 0 }}>
            <div style={{ width: 1, height: 12, background: '#1E2D45' }} />
            <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'rgba(74,143,164,0.1)', border: '1px solid rgba(74,143,164,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Plane size={10} style={{ color: '#4A8FA4' }} />
            </div>
            <div style={{ width: 1, height: 12, background: '#1E2D45' }} />
          </div>
          <div style={{ textAlign: 'center', flex: 1 }}>
            <p style={{ color: '#F0F2F8', fontSize: 26, fontWeight: 900, lineHeight: 1 }}>{deal.toCode}</p>
            <p style={{ color: '#6A7D99', fontSize: 11, marginTop: 3 }}>{deal.toCity}</p>
          </div>
        </div>

        {/* Date + countdown */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Calendar size={12} style={{ color: '#4A5A72' }} />
            <p style={{ color: '#6A7D99', fontSize: 12 }}>Dep. <span style={{ color: '#8A9BB8', fontWeight: 600 }}>{deal.departureDate}</span></p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '5px 10px', borderRadius: 10, background: expired ? '#0D1220' : 'rgba(201,168,76,0.06)', border: `1px solid ${expired ? '#1A2236' : 'rgba(201,168,76,0.18)'}` }}>
            <Clock size={10} style={{ color: expired ? '#3A4A62' : '#C9A84C' }} />
            <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 12, color: expired ? '#3A4A62' : '#C9A84C' }}>
              {expired ? 'Expired' : `${h}:${m}:${s}`}
            </span>
          </div>
        </div>

        {/* Price */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 16, marginTop: 'auto' }}>
          <div>
            <p style={{ color: '#3A4A62', fontSize: 12, textDecoration: 'line-through', marginBottom: 2 }}>${deal.originalPrice}</p>
            <p style={{ color: '#C9A84C', fontSize: 28, fontWeight: 900, lineHeight: 1 }}>${deal.discountedPrice}</p>
            <p style={{ color: '#4A5A72', fontSize: 11, marginTop: 3 }}>per person</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: 11, padding: '5px 10px', borderRadius: 20, background: 'rgba(76,175,80,0.1)', color: '#4CAF50', border: '1px solid rgba(76,175,80,0.2)', fontWeight: 700 }}>-{discount}%</span>
            <p style={{ color: '#4CAF50', fontSize: 11, fontWeight: 600, marginTop: 5 }}>Save ${saved}</p>
          </div>
        </div>

        {/* CTA */}
        <Link href={`/flights?to=${deal.toCode}&toCity=${deal.toCity}`}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', padding: '11px 0', borderRadius: 14, fontWeight: 700, fontSize: 13, textDecoration: 'none', background: expired ? '#111827' : 'linear-gradient(135deg,#D4A84C,#C9A84C)', color: expired ? '#3A4A62' : '#0A0E1A', boxShadow: expired ? 'none' : '0 3px 12px rgba(201,168,76,0.28)', border: expired ? '1px solid #1E2D45' : 'none' }}>
          {expired ? 'Deal Ended' : <><Plane size={13} /> Book This Deal</>}
        </Link>
      </div>
    </motion.div>
  );
}

/* ─── Main page ─────────────────────────────────────────────────── */

export default function HomePage() {
  const router = useRouter();
  const tr = useTranslation();
  const [deals, setDeals] = useState<FlightDeal[]>([]);
  const [mounted, setMounted] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [email, setEmail] = useState('');
  const [selectedDest, setSelectedDest] = useState(0);

  useEffect(() => {
    setDeals(generateDeals());
    setMounted(true);
  }, []);

  return (
    <div style={{ background: '#0A0E1A' }}>
      <Header />

      {/* ══ HERO ══════════════════════════════════════════════════ */}
      <section className="relative min-h-screen flex flex-col items-center justify-center" style={{ overflow: 'visible' }}>

        {/* Background layers */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute inset-0" style={{ background: 'linear-gradient(160deg,#080C18 0%,#0D1A2E 50%,#080E18 100%)' }} />

          {/* Radial glow top-right */}
          <div className="absolute top-0 right-0 w-2/3 h-2/3 opacity-25"
            style={{ background: 'radial-gradient(ellipse at top right,#1A3050,transparent 65%)' }} />

          {/* Pulsing gold orb */}
          <motion.div
            animate={{ scale: [1, 1.1, 1], opacity: [0.09, 0.15, 0.09] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute rounded-full blur-[120px]"
            style={{ width: 700, height: 700, top: '20%', left: '30%', background: '#C9A84C', transform: 'translate(-50%,-50%)' }}
          />

          {/* Pulsing teal orb */}
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.07, 0.12, 0.07] }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
            className="absolute rounded-full blur-[100px]"
            style={{ width: 450, height: 450, bottom: '15%', right: '10%', background: '#4A8FA4' }}
          />

          {/* Dot grid */}
          <div className="absolute inset-0" style={{ opacity: 0.035,
            backgroundImage: 'radial-gradient(#C9A84C 1.5px,transparent 1.5px)',
            backgroundSize: '52px 52px' }} />

          {/* Floating planes */}
          {mounted && [
            { top: '15%', delay: '0s',  dur: '24s', size: 13, op: 0.15 },
            { top: '52%', delay: '9s',  dur: '30s', size: 17, op: 0.20 },
            { top: '78%', delay: '17s', dur: '21s', size: 12, op: 0.13 },
          ].map(({ top, delay, dur, size, op }, i) => (
            <div key={i} className="absolute pointer-events-none"
              style={{ top, left: -80, animation: `float-plane ${dur} ${delay} infinite linear` }}>
              <Plane size={size} style={{ color: '#C9A84C', opacity: op }} />
            </div>
          ))}
        </div>

        {/* Hero content */}
        <div style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 1100, margin: '0 auto', padding: '112px 24px 80px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

          {/* Trust badge */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '7px 18px', borderRadius: 999, fontSize: 13, fontWeight: 600, marginBottom: 32, background: 'rgba(201,168,76,.08)', border: '1px solid rgba(201,168,76,.25)', color: '#C9A84C', backdropFilter: 'blur(8px)' }}>
              <Star size={13} fill="#C9A84C" />
              Live fares from 200+ airlines · updated every minute
            </div>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            style={{ fontSize: 'clamp(2.6rem,8vw,5.2rem)', fontWeight: 900, lineHeight: 1.04, letterSpacing: '-0.02em', marginBottom: 20, textAlign: 'center' }}
          >
            <span style={{ color: '#F0F2F8' }}>Fly </span>
            <span style={{ background: 'linear-gradient(100deg,#D4A84C 0%,#F5D98A 45%,#C9A84C 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Anywhere</span>
            <br />
            <span style={{ color: '#F0F2F8' }}>For Less</span>
          </motion.h1>

          {/* Sub-headline */}
          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}
            style={{ color: '#8A9BB8', fontSize: 17, lineHeight: 1.7, marginBottom: 52, maxWidth: 520, textAlign: 'center' }}
          >
            {tr.hero.subtitle}
          </motion.p>

          {/* ── Search panel ── */}
          <motion.div
            initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            style={{ width: '100%', position: 'relative' }}
          >
            {/* Glow halo behind the panel */}
            <div style={{ position: 'absolute', inset: -2, borderRadius: 26, background: 'linear-gradient(135deg,rgba(201,168,76,0.25),rgba(74,143,164,0.1),rgba(201,168,76,0.15))', filter: 'blur(12px)', zIndex: -1 }} />

            <div style={{ borderRadius: 24, background: 'rgba(8,12,22,0.92)', border: '1px solid rgba(42,58,85,0.7)', backdropFilter: 'blur(32px)', boxShadow: '0 32px 80px rgba(0,0,0,0.55)' }}>
              {/* Gold top line */}
              <div style={{ height: 2, borderRadius: '24px 24px 0 0', background: 'linear-gradient(90deg,transparent,rgba(201,168,76,0.6) 30%,rgba(245,217,138,0.8) 50%,rgba(201,168,76,0.6) 70%,transparent)' }} />
              <div style={{ padding: '28px 28px 24px' }}>
                <SearchForm />
              </div>
            </div>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 48, marginTop: 52, flexWrap: 'wrap' }}
          >
            {STATS.map(({ value, label }) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <p style={{ color: '#C9A84C', fontSize: 'clamp(1.4rem,3vw,2rem)', fontWeight: 900, lineHeight: 1, marginBottom: 4 }}>{value}</p>
                <p style={{ color: '#4A5A72', fontSize: 13 }}>{label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ opacity: [0.45, 0.85, 0.45] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5"
        >
          <div className="w-5 h-8 rounded-full flex items-start justify-center pt-1.5"
            style={{ border: '1.5px solid rgba(201,168,76,.45)' }}>
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
              className="w-1 h-2 rounded-full"
              style={{ background: '#C9A84C' }}
            />
          </div>
          <p className="text-[10px] font-semibold tracking-[0.18em] uppercase" style={{ color: 'rgba(201,168,76,.45)' }}>Scroll</p>
        </motion.div>
      </section>

      {/* ══ AIRLINE PARTNERS ══════════════════════════════════════ */}
      <Section bg="linear-gradient(180deg,#07090F,#0B1018)">
        <style>{`
          .airline-flip-inner {
            width: 100%; height: 100%;
            position: relative;
            transform-style: preserve-3d;
            transition: transform 0.68s cubic-bezier(0.4,0.2,0.2,1);
          }
          .airline-flip-wrap:hover .airline-flip-inner { transform: rotateY(180deg); }
          .airline-face {
            position: absolute; inset: 0;
            backface-visibility: hidden;
            -webkit-backface-visibility: hidden;
            border-radius: 20px;
          }
          .airline-back { transform: rotateY(180deg); }
          .airline-flip-wrap { perspective: 1100px; height: 310px; cursor: pointer; }
          @media(max-width:900px){ .airline-grid { grid-template-columns: repeat(2,1fr) !important; } }
          @media(max-width:520px){ .airline-grid { grid-template-columns: 1fr !important; } }
          @keyframes sweepGlow {
            0%   { left: -80%; }
            100% { left: 120%; }
          }
        `}</style>

        <SectionHeading
          eyebrow="Our Partners"
          title={tr.sections.airlines}
          subtitle={tr.sections.airlinesSub}
        />

        {/* Stats bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, marginBottom: 52, flexWrap: 'wrap' }}>
          {[
            { value: '200+', label: 'Partner Airlines' },
            { value: '1,200+', label: 'Global Routes'  },
            { value: '500+', label: 'Destinations'     },
          ].map(({ value, label }, i) => (
            <div key={label} style={{ textAlign: 'center', padding: '0 36px', borderRight: i < 2 ? '1px solid #1A2538' : 'none' }}>
              <p style={{ color: '#C9A84C', fontSize: 28, fontWeight: 900, lineHeight: 1 }}>{value}</p>
              <p style={{ color: '#4A5A72', fontSize: 13, marginTop: 6 }}>{label}</p>
            </div>
          ))}
        </div>

        {/* Flip card grid */}
        <div className="airline-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
          {AIRLINES.map((a, i) => (
            <motion.div
              key={a.code}
              className="airline-flip-wrap"
              initial={{ opacity: 0, y: 50, rotateX: -18 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => router.push(`/flights?airline=${encodeURIComponent(a.name)}`)}
            >
              <div className="airline-flip-inner">

                {/* ── FRONT FACE ── */}
                <div
                  className="airline-face"
                  style={{
                    background: `linear-gradient(145deg, #0D1422, #0A1018)`,
                    border: `1.5px solid ${a.color}35`,
                    boxShadow: `0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.03)`,
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center',
                    padding: '24px 20px', overflow: 'hidden',
                  }}
                >
                  {/* Sweep shimmer */}
                  <div style={{
                    position: 'absolute', top: 0, bottom: 0, width: '60%',
                    background: `linear-gradient(90deg, transparent, ${a.color}08, transparent)`,
                    animation: 'sweepGlow 3.5s ease-in-out infinite',
                    animationDelay: `${i * 0.4}s`,
                    pointerEvents: 'none',
                  }} />

                  {/* Top accent line */}
                  <div style={{ position: 'absolute', top: 0, left: '25%', right: '25%', height: 2, background: `linear-gradient(90deg, transparent, ${a.color}, transparent)`, borderRadius: '0 0 4px 4px' }} />

                  {/* Logo orb with brand glow */}
                  <div style={{ position: 'relative', marginBottom: 16 }}>
                    <div style={{
                      width: 88, height: 88, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(255,255,255,0.97)',
                      border: `2.5px solid ${a.color}60`,
                      boxShadow: `0 0 32px ${a.color}30, 0 4px 20px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.8)`,
                      overflow: 'hidden',
                    }}>
                      <img
                        src={a.logo} alt={a.name}
                        style={{ width: 58, height: 58, objectFit: 'contain' }}
                        onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                      />
                    </div>
                    {/* IATA badge */}
                    <div style={{
                      position: 'absolute', bottom: -4, right: -4,
                      padding: '3px 7px', borderRadius: 8,
                      background: a.color, color: '#fff',
                      fontSize: 9, fontWeight: 900, letterSpacing: '0.06em',
                      boxShadow: `0 2px 8px ${a.color}60`,
                    }}>{a.code}</div>
                  </div>

                  <p style={{ color: '#F0F2F8', fontWeight: 800, fontSize: 14, textAlign: 'center', lineHeight: 1.3, marginBottom: 5 }}>{a.name}</p>
                  <p style={{ color: `${a.color}AA`, fontSize: 11, fontStyle: 'italic', marginBottom: 12 }}>{a.tagline}</p>

                  {a.tag && (
                    <div style={{ padding: '4px 12px', borderRadius: 20, background: `${a.color}18`, border: `1px solid ${a.color}45` }}>
                      <span style={{ color: a.color, fontSize: 10, fontWeight: 700 }}>{a.tag}</span>
                    </div>
                  )}

                  {/* Hover hint */}
                  <p style={{ position: 'absolute', bottom: 12, color: '#2A3A55', fontSize: 10, fontWeight: 600, letterSpacing: '0.06em' }}>
                    HOVER TO EXPLORE
                  </p>
                </div>

                {/* ── BACK FACE ── */}
                <div
                  className="airline-face airline-back"
                  style={{
                    background: `linear-gradient(145deg, ${a.color}16, ${a.color}08, #0A1018)`,
                    border: `1.5px solid ${a.color}60`,
                    boxShadow: `0 8px 40px ${a.color}25, inset 0 1px 0 rgba(255,255,255,0.05)`,
                    display: 'flex', flexDirection: 'column',
                    padding: '20px 18px', overflow: 'hidden',
                  }}
                >
                  {/* Top accent */}
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg,${a.color},${a.color}44)`, borderRadius: '20px 20px 0 0' }} />

                  {/* Header: logo + name */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                    <div style={{
                      width: 42, height: 42, borderRadius: 12, flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(255,255,255,0.95)',
                      border: `1.5px solid ${a.color}50`,
                      boxShadow: `0 2px 12px ${a.color}25`,
                      overflow: 'hidden',
                    }}>
                      <img
                        src={a.logo} alt={a.name}
                        style={{ width: 30, height: 30, objectFit: 'contain' }}
                        onError={e => {
                          (e.currentTarget as HTMLImageElement).style.display = 'none';
                          (e.currentTarget.parentElement as HTMLElement).innerHTML =
                            `<span style="font-size:10px;font-weight:900;color:${a.color}">${a.code}</span>`;
                        }}
                      />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ color: '#F0F2F8', fontWeight: 800, fontSize: 13, lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.name}</p>
                      <p style={{ color: '#4A5A72', fontSize: 10 }}>{a.hub} · {a.region}</p>
                    </div>
                  </div>

                  {/* Stats row */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 5, marginBottom: 10 }}>
                    {[
                      { val: a.rating.toFixed(1), sub: 'Rating' },
                      { val: `${a.routes}+`,      sub: 'Routes' },
                      { val: a.hub.split(' ')[0], sub: 'Hub'    },
                    ].map(({ val, sub }) => (
                      <div key={sub} style={{ textAlign: 'center', padding: '7px 4px', borderRadius: 10, background: 'rgba(0,0,0,0.3)', border: '1px solid #1A2538' }}>
                        <p style={{ color: a.color, fontSize: 13, fontWeight: 900, lineHeight: 1 }}>{val}</p>
                        <p style={{ color: '#3A4A62', fontSize: 9, marginTop: 2, fontWeight: 600 }}>{sub}</p>
                      </div>
                    ))}
                  </div>

                  {/* Star rating */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginBottom: 10 }}>
                    {Array.from({ length: 5 }, (_, si) => (
                      <Star key={si} size={11}
                        fill={si < Math.floor(a.rating) ? '#C9A84C' : 'none'}
                        style={{ color: si < Math.floor(a.rating) ? '#C9A84C' : '#2A3A55' }} />
                    ))}
                    <span style={{ color: '#C9A84C', fontSize: 11, fontWeight: 700, marginLeft: 4 }}>{a.rating} / 5.0</span>
                  </div>

                  {/* Perks */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 12 }}>
                    {a.perks.map(perk => (
                      <span key={perk} style={{ padding: '3px 8px', borderRadius: 8, background: `${a.color}14`, border: `1px solid ${a.color}35`, color: a.color, fontSize: 10, fontWeight: 600 }}>
                        {perk}
                      </span>
                    ))}
                  </div>

                  {/* Book CTA */}
                  <div style={{
                    marginTop: 'auto', padding: '10px 14px', borderRadius: 12,
                    background: `linear-gradient(135deg, ${a.color}, ${a.color}CC)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                    boxShadow: `0 4px 18px ${a.color}35`,
                  }}>
                    <Plane size={13} style={{ color: '#fff' }} />
                    <span style={{ color: '#fff', fontSize: 12, fontWeight: 800 }}>Book with {a.code}</span>
                    <ArrowRight size={12} style={{ color: '#fff' }} />
                  </div>
                </div>

              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ══ POPULAR DESTINATIONS ══════════════════════════════════ */}
      <Section id="destinations">
        <style>{`
          .dest-thumb { transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease; cursor: pointer; }
          .dest-thumb:hover { transform: translateY(-3px); box-shadow: 0 12px 32px rgba(0,0,0,0.5) !important; }
          .dest-thumb-img { transition: transform 0.5s ease; }
          .dest-thumb:hover .dest-thumb-img { transform: scale(1.07); }
          @media(max-width:960px){ .dest-layout { grid-template-columns: 1fr !important; } .dest-thumbs { grid-template-columns: repeat(3,1fr) !important; } }
          @media(max-width:640px){ .dest-thumbs { grid-template-columns: repeat(2,1fr) !important; } }
        `}</style>

        <SectionHeading
          eyebrow="Popular Routes"
          title={tr.sections.destinations}
          subtitle={tr.sections.destinationsSub}
        />

        <div className="dest-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, alignItems: 'stretch' }}>

          {/* ── LEFT: Featured panel ── */}
          <div style={{ position: 'relative', borderRadius: 24, overflow: 'hidden', minHeight: 540, background: '#0C1220' }}>
            {/* Photo with crossfade */}
            <motion.img
              key={DESTINATIONS[selectedDest].code + '-photo'}
              src={DESTINATIONS[selectedDest].photo}
              alt={DESTINATIONS[selectedDest].city}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }}
            />

            {/* Gradient overlay */}
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.1) 35%, rgba(0,0,0,0.72) 70%, rgba(0,0,0,0.94) 100%)' }} />

            {/* Top badges */}
            <div style={{ position: 'absolute', top: 18, left: 18, right: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ padding: '5px 12px', borderRadius: 10, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <span style={{ color: '#F0F2F8', fontSize: 12, fontWeight: 800, letterSpacing: '0.12em' }}>{DESTINATIONS[selectedDest].code}</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {DESTINATIONS[selectedDest].hot && (
                  <div style={{ padding: '5px 11px', borderRadius: 10, background: 'rgba(220,60,30,0.75)', backdropFilter: 'blur(8px)', border: '1px solid rgba(220,60,30,0.4)' }}>
                    <span style={{ color: '#fff', fontSize: 11, fontWeight: 700 }}>🔥 Hot Deal</span>
                  </div>
                )}
                {DESTINATIONS[selectedDest].trending && (
                  <div style={{ padding: '5px 11px', borderRadius: 10, background: 'rgba(76,175,80,0.72)', backdropFilter: 'blur(8px)', border: '1px solid rgba(76,175,80,0.4)' }}>
                    <span style={{ color: '#fff', fontSize: 11, fontWeight: 700 }}>📈 Trending</span>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom content — animated on change */}
            <AnimatePresence mode="wait">
              <motion.div
                key={DESTINATIONS[selectedDest].code}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.38, ease: 'easeOut' }}
                style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '0 24px 24px' }}
              >
                {/* City + country */}
                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 10 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                      <span style={{ fontSize: 22 }}>{DESTINATIONS[selectedDest].emoji}</span>
                      <h2 style={{ color: '#F0F2F8', fontSize: 'clamp(1.8rem,3.5vw,2.6rem)', fontWeight: 900, lineHeight: 1, margin: 0 }}>
                        {DESTINATIONS[selectedDest].city}
                      </h2>
                    </div>
                    <p style={{ color: 'rgba(240,242,248,0.6)', fontSize: 14, marginBottom: 6 }}>
                      {DESTINATIONS[selectedDest].country} · {DESTINATIONS[selectedDest].tagline}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{ color: 'rgba(201,168,76,0.7)', fontSize: 12, marginBottom: 2 }}>from</p>
                    <p style={{ color: '#C9A84C', fontSize: 38, fontWeight: 900, lineHeight: 1 }}>${DESTINATIONS[selectedDest].price}</p>
                  </div>
                </div>

                {/* Description */}
                <p style={{ color: 'rgba(240,242,248,0.72)', fontSize: 13.5, lineHeight: 1.65, marginBottom: 16 }}>
                  {DESTINATIONS[selectedDest].desc}
                </p>

                {/* Info chips row */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                  {[
                    { icon: Clock,       value: DESTINATIONS[selectedDest].flightTime, label: 'Flight time' },
                    { icon: Thermometer, value: DESTINATIONS[selectedDest].climate,    label: 'Climate'     },
                    { icon: Calendar,    value: DESTINATIONS[selectedDest].bestTime,   label: 'Best time'   },
                    { icon: Globe,       value: DESTINATIONS[selectedDest].language,   label: 'Language'    },
                    { icon: Banknote,    value: DESTINATIONS[selectedDest].currency,   label: 'Currency'    },
                  ].map(({ icon: Icon, value, label }) => (
                    <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 10, background: 'rgba(14,20,32,0.75)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.08)' }}>
                      <Icon size={12} style={{ color: '#C9A84C', flexShrink: 0 }} />
                      <span style={{ color: 'rgba(240,242,248,0.85)', fontSize: 12, fontWeight: 600 }}>{value}</span>
                    </div>
                  ))}
                </div>

                {/* Top attractions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Eye size={12} style={{ color: '#C9A84C' }} />
                    <span style={{ color: 'rgba(201,168,76,0.8)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Top Sights</span>
                  </div>
                  {DESTINATIONS[selectedDest].attractions.map((a) => (
                    <span key={a} style={{ padding: '4px 10px', borderRadius: 8, background: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.25)', color: '#C9A84C', fontSize: 12, fontWeight: 600 }}>
                      {a}
                    </span>
                  ))}
                </div>

                {/* CTA button */}
                <Link
                  href={`/flights?to=${DESTINATIONS[selectedDest].code}&toCity=${encodeURIComponent(DESTINATIONS[selectedDest].city)}&toAirport=${encodeURIComponent(DESTINATIONS[selectedDest].airport)}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '13px 28px', borderRadius: 14, fontWeight: 800, fontSize: 14, textDecoration: 'none', color: '#0A0E1A', background: 'linear-gradient(135deg,#D4A84C,#C9A84C)', boxShadow: '0 4px 24px rgba(201,168,76,0.4)' }}>
                  <Plane size={15} /> Explore Flights from ${DESTINATIONS[selectedDest].price}
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* ── RIGHT: Thumbnail stack ── */}
          <div className="dest-thumbs" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: 'repeat(3, 1fr)', gap: 12, height: '100%' }}>
            {DESTINATIONS.map((dest, i) => {
              const active = i === selectedDest;
              return (
                <motion.button
                  key={dest.code}
                  className="dest-thumb"
                  onClick={() => setSelectedDest(i)}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06, duration: 0.4 }}
                  style={{
                    position: 'relative', borderRadius: 16, overflow: 'hidden',
                    height: '100%', minHeight: 140, border: `2px solid ${active ? '#C9A84C' : '#1A2538'}`,
                    boxShadow: active ? '0 0 0 1px rgba(201,168,76,0.35), 0 8px 28px rgba(0,0,0,0.45)' : '0 4px 16px rgba(0,0,0,0.3)',
                    background: '#0C1220', padding: 0, textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  {/* Photo */}
                  <img
                    src={dest.photo}
                    alt={dest.city}
                    className="dest-thumb-img"
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }}
                  />

                  {/* Overlay */}
                  <div style={{ position: 'absolute', inset: 0, background: active ? 'rgba(0,0,0,0.38)' : 'rgba(0,0,0,0.52)' }} />

                  {/* Active ring glow */}
                  {active && (
                    <div style={{ position: 'absolute', inset: 0, border: '2px solid rgba(201,168,76,0.5)', borderRadius: 14, pointerEvents: 'none' }} />
                  )}

                  {/* Content */}
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '10px 12px', background: 'linear-gradient(transparent, rgba(0,0,0,0.8))' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 2 }}>
                      <span style={{ fontSize: 13 }}>{dest.emoji}</span>
                      <p style={{ color: '#F0F2F8', fontWeight: 800, fontSize: 13, lineHeight: 1 }}>{dest.city}</p>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'rgba(240,242,248,0.5)', fontSize: 10 }}>{dest.flightTime}</span>
                      <span style={{ color: '#C9A84C', fontWeight: 800, fontSize: 14 }}>${dest.price}</span>
                    </div>
                  </div>

                  {/* Active checkmark */}
                  {active && (
                    <div style={{ position: 'absolute', top: 8, right: 8, width: 22, height: 22, borderRadius: '50%', background: '#C9A84C', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <CheckCircle size={13} style={{ color: '#0A0E1A' }} />
                    </div>
                  )}

                  {/* Hot/Trending dot */}
                  {(dest.hot || dest.trending) && !active && (
                    <div style={{ position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: '50%', background: dest.hot ? '#FF5520' : '#4CAF50' }} />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 44 }}>
          <Link href="/flights"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '13px 28px', borderRadius: 14, fontSize: 14, fontWeight: 700, textDecoration: 'none', color: '#C9A84C', background: 'rgba(201,168,76,0.07)', border: '1px solid rgba(201,168,76,0.25)' }}>
            View All Destinations <ArrowRight size={15} />
          </Link>
        </div>
      </Section>

      {/* ══ FLASH DEALS ═══════════════════════════════════════════ */}
      <Section id="deals" bg="linear-gradient(180deg,#080C18,#0C1120)" border="#1A2640">
        <SectionHeading
          eyebrow="Limited Time Only"
          title={tr.sections.deals}
          subtitle={tr.sections.dealsSub}
        />

        {/* Header row: live badge + count */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 999, background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.18)' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#C9A84C', display: 'inline-block', animation: 'dealPulse 1.6s ease-in-out infinite' }} />
            <span style={{ color: '#C9A84C', fontSize: 12, fontWeight: 600 }}>Live deals — refreshed every hour</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#4A5A72', fontSize: 13 }}>
            <Zap size={13} style={{ color: '#C9A84C' }} />
            <span><span style={{ color: '#F0F2F8', fontWeight: 700 }}>{deals.length}</span> deals available now</span>
          </div>
        </div>

        {/* Featured deal (Deal of the Day) */}
        {deals.filter(d => d.featured).map(d => (
          <FeaturedDealCard key={d.id} deal={d} />
        ))}

        {/* Regular deal grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 18 }}>
          {deals.filter(d => !d.featured).map(d => (
            <DealCard key={d.id} deal={d} />
          ))}
        </div>

        {/* View all */}
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 40 }}>
          <Link href="/flights"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 28px', borderRadius: 14, fontSize: 14, fontWeight: 700, textDecoration: 'none', color: '#C9A84C', background: 'rgba(201,168,76,0.07)', border: '1px solid rgba(201,168,76,0.25)' }}>
            Browse All Flights <ArrowRight size={15} />
          </Link>
        </div>

        <style>{`@keyframes dealPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.5;transform:scale(1.4)}}`}</style>
      </Section>

      {/* ══ HOW IT WORKS ══════════════════════════════════════════ */}
      <Section bg="linear-gradient(180deg,#080C16,#0A0E1A)" border="#1A2640">
        <style>{`
          @keyframes floatY { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
          @keyframes orbitDot { 0%{transform:rotate(0deg) translateX(38px)} 100%{transform:rotate(360deg) translateX(38px)} }
          @keyframes dashMove { to { stroke-dashoffset: -24; } }
          @keyframes stepGlow { 0%,100%{box-shadow:0 0 0 0 rgba(201,168,76,0)} 50%{box-shadow:0 0 32px 8px rgba(201,168,76,0.18)} }
          .step-card { transition: box-shadow 0.35s ease, border-color 0.35s ease; cursor: default; }
          .step-card:hover { box-shadow: 0 32px 64px rgba(0,0,0,0.55), 0 0 0 1px rgba(201,168,76,0.22) !important; }
        `}</style>

        <SectionHeading
          eyebrow="How It Works"
          title={tr.sections.howItWorks}
          subtitle={tr.sections.howItWorksSub}
        />

        {/* 3-column grid with perspective wrapper */}
        <div style={{ perspective: '1200px', perspectiveOrigin: '50% 40%' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24, position: 'relative', alignItems: 'stretch' }}>
            <style>{`@media(max-width:800px){.steps-grid{grid-template-columns:1fr!important}}`}</style>

            {/* SVG connector line — desktop only */}
            <div style={{ position: 'absolute', top: 88, left: 'calc(33.33% - 12px)', right: 'calc(33.33% - 12px)', height: 2, pointerEvents: 'none', zIndex: 0 }} className="steps-connector">
              <style>{`.steps-connector{display:block}@media(max-width:800px){.steps-connector{display:none!important}}`}</style>
              <svg width="100%" height="2" style={{ overflow: 'visible' }}>
                <line x1="0" y1="1" x2="100%" y2="1"
                  stroke="rgba(201,168,76,0.18)" strokeWidth="1.5"
                  strokeDasharray="6 5" />
                {/* Animated travel dot */}
                <circle r="4" fill="#C9A84C" opacity="0.8">
                  <animateMotion dur="2.8s" repeatCount="indefinite" path="M0,1 L800,1" />
                </circle>
              </svg>
            </div>

            {[
              {
                step: 1,
                label: '01',
                Icon: Search,
                color: '#4A8FA4',
                glow: 'rgba(74,143,164,0.22)',
                border: 'rgba(74,143,164,0.35)',
                ring: 'rgba(74,143,164,0.12)',
                title: tr.steps.s1title,
                desc: tr.steps.s1desc,
                floatDelay: '0s',
                rotateEntry: [-12, 0],
              },
              {
                step: 2,
                label: '02',
                Icon: Plane,
                color: '#C9A84C',
                glow: 'rgba(201,168,76,0.22)',
                border: 'rgba(201,168,76,0.45)',
                ring: 'rgba(201,168,76,0.10)',
                title: tr.steps.s2title,
                desc: tr.steps.s2desc,
                floatDelay: '0.6s',
                rotateEntry: [-12, 0],
                featured: true,
              },
              {
                step: 3,
                label: '03',
                Icon: Ticket,
                color: '#4CAF50',
                glow: 'rgba(76,175,80,0.22)',
                border: 'rgba(76,175,80,0.35)',
                ring: 'rgba(76,175,80,0.10)',
                title: tr.steps.s3title,
                desc: tr.steps.s3desc,
                floatDelay: '1.2s',
                rotateEntry: [-12, 0],
              },
            ].map(({ step, label, Icon, color, glow, border, ring, title, desc, floatDelay, featured }, i) => (
              <motion.div
                key={step}
                className="steps-grid"
                initial={{ opacity: 0, y: 48, rotateX: -12 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.14, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{
                  rotateY: i === 0 ? 6 : i === 2 ? -6 : 0,
                  rotateX: -4,
                  scale: 1.035,
                  z: 30,
                  transition: { duration: 0.3, ease: 'easeOut' },
                }}
                style={{
                  transformStyle: 'preserve-3d',
                  position: 'relative',
                  zIndex: featured ? 2 : 1,
                }}
              >
                {/* Glow backdrop */}
                <div style={{
                  position: 'absolute', inset: -1, borderRadius: 26,
                  background: `radial-gradient(ellipse at 50% 0%,${glow},transparent 70%)`,
                  opacity: featured ? 1 : 0.5,
                  transition: 'opacity 0.3s',
                  pointerEvents: 'none',
                }} />

                {/* Card */}
                <div
                  className="step-card"
                  style={{
                    position: 'relative',
                    borderRadius: 24,
                    padding: featured ? '36px 28px 32px' : '32px 24px 28px',
                    background: featured
                      ? 'linear-gradient(160deg,#111828,#0D1422)'
                      : 'linear-gradient(160deg,#0E1420,#0B1018)',
                    border: `1.5px solid ${featured ? border : '#1A2538'}`,
                    boxShadow: featured
                      ? `0 24px 56px rgba(0,0,0,0.5), 0 0 0 1px ${border}`
                      : '0 8px 32px rgba(0,0,0,0.35)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    height: '100%',
                    boxSizing: 'border-box',
                    overflow: 'hidden',
                  }}
                >
                  {/* Top accent line */}
                  <div style={{ position: 'absolute', top: 0, left: '20%', right: '20%', height: 2, borderRadius: '0 0 4px 4px', background: `linear-gradient(90deg,transparent,${color},transparent)` }} />

                  {/* Floating step number — 3D raised */}
                  <div style={{
                    position: 'absolute',
                    top: 18, right: 18,
                    width: 34, height: 34,
                    borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: color,
                    color: '#0A0E1A',
                    fontSize: 13, fontWeight: 900,
                    boxShadow: `0 4px 16px ${glow}, 0 2px 0 rgba(0,0,0,0.3)`,
                    transform: 'translateZ(20px)',
                  }}>
                    {label}
                  </div>

                  {/* Icon orb with floating animation */}
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: i * 0.5 }}
                    style={{
                      width: 96, height: 96,
                      borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      marginBottom: 28,
                      position: 'relative',
                      background: `radial-gradient(circle at 35% 35%,${ring} 0%,rgba(0,0,0,0) 70%)`,
                      border: `1.5px solid ${border}`,
                      boxShadow: `0 8px 32px ${glow}, inset 0 1px 0 rgba(255,255,255,0.05)`,
                    }}
                  >
                    {/* Inner ring */}
                    <div style={{
                      position: 'absolute', inset: 10, borderRadius: '50%',
                      border: `1px solid ${border}`, opacity: 0.4,
                    }} />
                    <Icon size={36} style={{ color, filter: `drop-shadow(0 0 12px ${color}88)` }} />
                  </motion.div>

                  <h3 style={{ color: '#F0F2F8', fontSize: 18, fontWeight: 900, marginBottom: 12, lineHeight: 1.2 }}>
                    {title}
                  </h3>
                  <p style={{ color: '#6A7D99', fontSize: 14, lineHeight: 1.7, maxWidth: 220 }}>
                    {desc}
                  </p>

                  {/* Bottom "step" label */}
                  <div style={{ marginTop: 24, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 14px', borderRadius: 20, background: ring, border: `1px solid ${border}` }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: color }} />
                    <span style={{ color, fontSize: 11, fontWeight: 700 }}>Step {step} of 3</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 56 }}>
          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
            <Link href="/flights"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '15px 36px', borderRadius: 16, fontWeight: 800, fontSize: 15, textDecoration: 'none', color: '#0A0E1A', background: 'linear-gradient(135deg,#D4A84C,#C9A84C)', boxShadow: '0 6px 28px rgba(201,168,76,0.35)' }}>
              <Plane size={17} /> Start Searching
            </Link>
          </motion.div>
        </div>
      </Section>

      {/* ══ NEWSLETTER ════════════════════════════════════════════ */}
      <Section bg="linear-gradient(180deg,#07090F,#0B1018)">
        <motion.div
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{
            position: 'relative',
            borderRadius: 24,
            overflow: 'hidden',
            padding: '64px 48px',
            textAlign: 'center',
            maxWidth: 680,
            margin: '0 auto',
            background: 'linear-gradient(135deg,#111827,#172035)',
            border: '1px solid #2A3A55',
          }}
        >
          {/* Orb decorations */}
          <div style={{ position: 'absolute', top: 0, right: 0, width: 260, height: 260, borderRadius: '50%', filter: 'blur(80px)', opacity: 0.06, transform: 'translate(30%,-30%)', background: '#C9A84C', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: 0, left: 0, width: 200, height: 200, borderRadius: '50%', filter: 'blur(70px)', opacity: 0.05, transform: 'translate(-30%,30%)', background: '#4A8FA4', pointerEvents: 'none' }} />

          <div style={{ position: 'relative' }}>
            {/* Icon */}
            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 56, height: 56, borderRadius: 16, background: 'rgba(201,168,76,.12)', border: '1.5px solid rgba(201,168,76,.3)', marginBottom: 20 }}>
              <Mail size={24} style={{ color: '#C9A84C' }} />
            </div>

            {/* Eyebrow */}
            <p style={{ color: '#C9A84C', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: 12 }}>
              Stay Updated
            </p>

            {/* Heading */}
            <h2 style={{ color: '#F0F2F8', fontSize: 'clamp(1.6rem,3.5vw,2.4rem)', fontWeight: 900, lineHeight: 1.15, marginBottom: 14 }}>
              Get the Best Deals First
            </h2>

            {/* Sub */}
            <p style={{ color: '#8A9BB8', fontSize: 15, lineHeight: 1.7, maxWidth: 380, margin: '0 auto 36px' }}>
              Flash sales and exclusive offers — delivered straight to your inbox before anyone else.
            </p>

            {/* Form / success */}
            {emailSent ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: '#4CAF50', fontWeight: 600, fontSize: 15 }}>
                <CheckCircle size={20} /> You're on the list!
              </div>
            ) : (
              <form
                onSubmit={e => { e.preventDefault(); if (email) setEmailSent(true); }}
                style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 420, margin: '0 auto' }}
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  style={{ width: '100%', padding: '14px 20px', borderRadius: 14, outline: 'none', fontSize: 14, background: '#0A0E1A', border: '1px solid #2A3A55', color: '#F0F2F8', boxSizing: 'border-box' }}
                />
                <button
                  type="submit"
                  style={{ width: '100%', padding: '14px 24px', borderRadius: 14, fontWeight: 700, fontSize: 14, background: 'linear-gradient(135deg,#D4A84C,#C9A84C)', color: '#0A0E1A', boxShadow: '0 4px 16px rgba(201,168,76,.3)', border: 'none', cursor: 'pointer' }}
                >
                  Get Deal Alerts
                </button>
              </form>
            )}

            <p style={{ color: '#3A4A62', fontSize: 12, marginTop: 16 }}>No spam. Unsubscribe anytime.</p>
          </div>
        </motion.div>
      </Section>

      <Footer />
    </div>
  );
}
