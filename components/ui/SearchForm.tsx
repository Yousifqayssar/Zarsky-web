'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ArrowLeftRight, Plus, Minus, Calendar, MapPin, Clock, Users, ChevronDown } from 'lucide-react';
import { COUNTRIES } from '@/lib/flightData';
import { Country, Airport } from '@/lib/types';

const POPULAR_ROUTES = [
  { from: 'LHR', fromCity: 'London',   to: 'DXB', toCity: 'Dubai',     flag: '🇦🇪' },
  { from: 'JFK', fromCity: 'New York', to: 'NRT', toCity: 'Tokyo',     flag: '🇯🇵' },
  { from: 'IST', fromCity: 'Istanbul', to: 'CDG', toCity: 'Paris',     flag: '🇫🇷' },
  { from: 'DXB', fromCity: 'Dubai',    to: 'SIN', toCity: 'Singapore', flag: '🇸🇬' },
];

const RECENT_KEY = 'skyZarRecentAirports';

function getRecentAirports(): Array<{ country: Country; airport: Airport }> {
  try { const r = localStorage.getItem(RECENT_KEY); return r ? JSON.parse(r) : []; } catch { return []; }
}
function saveRecentAirport(entry: { country: Country; airport: Airport }) {
  try {
    const ex = getRecentAirports().filter(r => r.airport.code !== entry.airport.code);
    localStorage.setItem(RECENT_KEY, JSON.stringify([entry, ...ex].slice(0, 5)));
  } catch { /* ignore */ }
}

/* ── Airport dropdown ──────────────────────────────────────────── */
function AirportDropdown({
  value, onChange, placeholder, label, exclude,
}: {
  value: { country: Country; airport: Airport } | null;
  onChange: (v: { country: Country; airport: Airport }) => void;
  placeholder: string; label: string; exclude?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [recents, setRecents] = useState<Array<{ country: Country; airport: Airport }>>([]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  useEffect(() => { if (open) setRecents(getRecentAirports()); }, [open]);

  const filtered = COUNTRIES.flatMap(c =>
    c.airports
      .filter(a => a.code !== exclude && (
        a.city.toLowerCase().includes(search.toLowerCase()) ||
        a.code.toLowerCase().includes(search.toLowerCase()) ||
        a.name.toLowerCase().includes(search.toLowerCase()) ||
        c.name.toLowerCase().includes(search.toLowerCase())
      ))
      .map(a => ({ country: c, airport: a }))
  );

  const showRecents = search === '' && recents.filter(r => r.airport.code !== exclude).length > 0;

  const handleSelect = (entry: { country: Country; airport: Airport }) => {
    onChange(entry); saveRecentAirport(entry); setOpen(false); setSearch('');
  };

  return (
    <div ref={ref} style={{ position: 'relative', width: '100%', height: '100%' }}>
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        style={{ width: '100%', height: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
      >
        <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', color: '#4A5A72', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
          <MapPin size={10} /> {label}
        </p>
        {value ? (
          <>
            <p style={{ color: '#F0F2F8', fontSize: 26, fontWeight: 900, lineHeight: 1, marginBottom: 5 }}>{value.airport.code}</p>
            <p style={{ color: '#8A9BB8', fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {value.airport.city} · {value.airport.name.split(' ').slice(0, 3).join(' ')}
            </p>
          </>
        ) : (
          <>
            <p style={{ color: '#3A4A62', fontSize: 20, fontWeight: 700, marginBottom: 5 }}>{placeholder}</p>
            <p style={{ color: '#2A3A52', fontSize: 13 }}>Search destinations</p>
          </>
        )}
      </button>

      {open && (
        <div style={{ position: 'absolute', top: 'calc(100% + 12px)', left: 0, width: 320, zIndex: 100, borderRadius: 20, overflow: 'hidden', background: '#0B101C', border: '1px solid #1E2D45', boxShadow: '0 32px 80px rgba(0,0,0,0.7)' }}>
          <div style={{ padding: 12 }}>
            <input
              autoFocus
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="City, airport or code..."
              style={{ width: '100%', padding: '10px 14px', borderRadius: 12, fontSize: 13, outline: 'none', background: '#111827', border: '1px solid #1E2D45', color: '#F0F2F8', boxSizing: 'border-box' }}
            />
          </div>
          <div style={{ maxHeight: 300, overflowY: 'auto' }}>
            {showRecents && (
              <>
                <div style={{ padding: '6px 16px', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={10} style={{ color: '#4A5A72' }} />
                  <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#4A5A72' }}>Recent</p>
                </div>
                {recents.filter(r => r.airport.code !== exclude).slice(0, 3).map(({ country, airport }) => (
                  <button key={`recent-${airport.code}`} type="button" onClick={() => handleSelect({ country, airport })}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.04)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'none')}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>{country.flag}</div>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ color: '#F0F2F8', fontSize: 13, fontWeight: 700 }}>{airport.code} <span style={{ color: '#4A5A72', fontWeight: 400 }}>· {airport.city}</span></p>
                      <p style={{ color: '#3A4A62', fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{airport.name}</p>
                    </div>
                  </button>
                ))}
                <div style={{ height: 1, background: '#111827', margin: '4px 16px' }} />
                <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#4A5A72', padding: '6px 16px' }}>All Airports</p>
              </>
            )}
            {filtered.slice(0, 20).map(({ country, airport }) => (
              <button key={airport.code} type="button" onClick={() => handleSelect({ country, airport })}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.04)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'none')}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: '#111827', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>{country.flag}</div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ color: '#F0F2F8', fontSize: 13, fontWeight: 700 }}>{airport.code} <span style={{ color: '#4A5A72', fontWeight: 400 }}>· {airport.city}</span></p>
                  <p style={{ color: '#3A4A62', fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{airport.name}</p>
                </div>
              </button>
            ))}
            {filtered.length === 0 && (
              <p style={{ padding: '24px 16px', textAlign: 'center', color: '#4A5A72', fontSize: 13 }}>No airports found</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Date field ────────────────────────────────────────────────── */
function DateField({ label, value, onChange, min }: { label: string; value: string; onChange: (v: string) => void; min?: string }) {
  const formatted = value
    ? new Date(value + 'T00:00').toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' })
    : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
      <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', color: '#4A5A72', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
        <Calendar size={10} /> {label}
      </p>
      <input type="date" value={value} min={min} onChange={e => onChange(e.target.value)}
        style={{ background: 'transparent', outline: 'none', border: 'none', color: value ? '#F0F2F8' : '#3A4A62', fontSize: 22, fontWeight: 900, lineHeight: 1, marginBottom: 5, width: '100%', cursor: 'pointer', colorScheme: 'dark' }}
      />
      {formatted
        ? <p style={{ color: '#8A9BB8', fontSize: 13 }}>{formatted}</p>
        : <p style={{ color: '#2A3A52', fontSize: 13 }}>Select date</p>
      }
    </div>
  );
}

/* ── Passengers + Class popover ────────────────────────────────── */
function PaxClassSelector({ passengers, setPassengers, cabinClass, setCabinClass, pill = false }: {
  passengers: number; setPassengers: (n: number) => void;
  cabinClass: 'Economy' | 'Business'; setCabinClass: (c: 'Economy' | 'Business') => void;
  pill?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  return (
    <div ref={ref} style={{ position: 'relative', height: pill ? 'auto' : '100%' }}>
      <button type="button" onClick={() => setOpen(v => !v)}
        style={pill ? {
          display: 'flex', alignItems: 'center', gap: 8, padding: '7px 14px', borderRadius: 10,
          background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
          color: '#C9A84C', cursor: 'pointer', fontSize: 13, fontWeight: 600,
        } : {
          height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center',
          background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', padding: 0, width: '100%',
        }}>
        {pill ? (
          <>
            <Users size={13} style={{ color: '#8A9BB8' }} />
            <span style={{ color: '#F0F2F8' }}>{passengers} {passengers === 1 ? 'Adult' : 'Adults'}</span>
            <span style={{ color: '#4A5A72' }}>·</span>
            <span style={{ color: '#8A9BB8' }}>{cabinClass}</span>
            <ChevronDown size={12} style={{ color: '#4A5A72' }} />
          </>
        ) : (
          <>
            <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', color: '#4A5A72', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
              <Users size={10} /> Passengers
            </p>
            <p style={{ color: '#F0F2F8', fontSize: 22, fontWeight: 900, lineHeight: 1, marginBottom: 5 }}>
              {passengers} <span style={{ fontSize: 14, fontWeight: 600, color: '#8A9BB8' }}>{passengers === 1 ? 'Adult' : 'Adults'}</span>
            </p>
            <p style={{ color: '#8A9BB8', fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}>
              {cabinClass} <ChevronDown size={11} style={{ color: '#4A5A72' }} />
            </p>
          </>
        )}
      </button>

      {open && (
        <div style={{ position: 'absolute', top: 'calc(100% + 12px)', right: 0, width: 260, zIndex: 100, borderRadius: 20, background: '#0B101C', border: '1px solid #1E2D45', boxShadow: '0 32px 80px rgba(0,0,0,0.7)', padding: 20 }}>
          {/* Passengers */}
          <p style={{ color: '#4A5A72', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 14 }}>Passengers</p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <div>
              <p style={{ color: '#F0F2F8', fontWeight: 600, fontSize: 14 }}>Adults</p>
              <p style={{ color: '#4A5A72', fontSize: 12 }}>Age 12+</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button onClick={() => setPassengers(Math.max(1, passengers - 1))}
                style={{ width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: passengers <= 1 ? '#111827' : 'rgba(201,168,76,0.12)', border: `1px solid ${passengers <= 1 ? '#1E2D45' : 'rgba(201,168,76,0.3)'}`, color: passengers <= 1 ? '#3A4A62' : '#C9A84C', cursor: passengers <= 1 ? 'not-allowed' : 'pointer' }}>
                <Minus size={13} />
              </button>
              <span style={{ color: '#F0F2F8', fontWeight: 800, fontSize: 18, minWidth: 24, textAlign: 'center' }}>{passengers}</span>
              <button onClick={() => setPassengers(Math.min(9, passengers + 1))}
                style={{ width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(201,168,76,0.12)', border: '1px solid rgba(201,168,76,0.3)', color: '#C9A84C', cursor: 'pointer' }}>
                <Plus size={13} />
              </button>
            </div>
          </div>

          {/* Cabin class */}
          <p style={{ color: '#4A5A72', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 10 }}>Cabin Class</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {(['Economy', 'Business'] as const).map(cls => (
              <button key={cls} type="button" onClick={() => { setCabinClass(cls); setOpen(false); }}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 12, cursor: 'pointer', background: cabinClass === cls ? 'rgba(201,168,76,0.1)' : 'transparent', border: `1px solid ${cabinClass === cls ? 'rgba(201,168,76,0.35)' : '#1E2D45'}`, color: cabinClass === cls ? '#C9A84C' : '#8A9BB8', fontWeight: cabinClass === cls ? 700 : 400, fontSize: 14 }}>
                {cls}
                {cabinClass === cls && <span style={{ fontSize: 12 }}>✓</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Vertical divider ──────────────────────────────────────────── */
function VDivider() {
  return <div style={{ width: 1, alignSelf: 'stretch', margin: '16px 0', background: '#1E2D45', flexShrink: 0 }} />;
}

/* ── Main SearchForm ───────────────────────────────────────────── */
export default function SearchForm({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [tripType, setTripType] = useState<'one-way' | 'return'>('return');
  const [from, setFrom] = useState<{ country: Country; airport: Airport } | null>(null);
  const [to, setTo]     = useState<{ country: Country; airport: Airport } | null>(null);
  const [depDate, setDepDate] = useState('');
  const [retDate, setRetDate] = useState('');
  const [passengers, setPassengers] = useState(1);
  const [cabinClass, setCabinClass] = useState<'Economy' | 'Business'>('Economy');

  const today = new Date().toISOString().split('T')[0];
  const swap = () => { const t = from; setFrom(to); setTo(t); };

  const handleSearch = () => {
    if (!from || !to || !depDate) return;
    saveRecentAirport(from); saveRecentAirport(to);
    const params = new URLSearchParams({
      from: from.airport.code, to: to.airport.code,
      fromCity: from.airport.city, toCity: to.airport.city,
      fromAirport: from.airport.name, toAirport: to.airport.name,
      dep: depDate, pax: passengers.toString(), class: cabinClass,
      ...(tripType === 'return' && retDate ? { ret: retDate } : {}),
    });
    router.push(`/flights?${params}`);
  };

  const applyPopularRoute = (route: typeof POPULAR_ROUTES[0]) => {
    const all = COUNTRIES.flatMap(c => c.airports.map(a => ({ country: c, airport: a })));
    const f = all.find(e => e.airport.code === route.from);
    const t = all.find(e => e.airport.code === route.to);
    if (f) setFrom(f);
    if (t) setTo(t);
  };

  /* ── Compact mode (flights page strip) ──────────────────── */
  if (compact) {
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, padding: 10, borderRadius: 18, background: '#0E1420', border: '1px solid #1E2D45' }}>
        <div style={{ minWidth: 130, flex: 1 }}>
          <p style={{ fontSize: 10, color: '#4A5A72', fontWeight: 600, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.1em' }}>From</p>
          <AirportDropdown value={from} onChange={setFrom} placeholder="Origin" label="" exclude={to?.airport.code} />
        </div>
        <button onClick={swap} style={{ padding: 8, borderRadius: 10, background: '#111827', border: '1px solid #1E2D45', color: '#C9A84C', cursor: 'pointer', flexShrink: 0 }}>
          <ArrowLeftRight size={14} />
        </button>
        <div style={{ minWidth: 130, flex: 1 }}>
          <p style={{ fontSize: 10, color: '#4A5A72', fontWeight: 600, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.1em' }}>To</p>
          <AirportDropdown value={to} onChange={setTo} placeholder="Destination" label="" exclude={from?.airport.code} />
        </div>
        <div style={{ width: 1, height: 32, background: '#1E2D45', flexShrink: 0 }} />
        <div style={{ flexShrink: 0 }}>
          <p style={{ fontSize: 10, color: '#4A5A72', fontWeight: 600, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Departure</p>
          <input type="date" value={depDate} min={today} onChange={e => setDepDate(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: 10, fontSize: 13, outline: 'none', background: '#111827', border: '1px solid #1E2D45', color: '#F0F2F8', colorScheme: 'dark', width: 148 }} />
        </div>
        <button onClick={handleSearch} disabled={!from || !to || !depDate}
          style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 12, fontWeight: 700, fontSize: 13, cursor: (!from || !to || !depDate) ? 'not-allowed' : 'pointer', background: (!from || !to || !depDate) ? '#1E2D45' : 'linear-gradient(135deg,#D4A84C,#C9A84C)', color: (!from || !to || !depDate) ? '#3A4A62' : '#0A0E1A', border: 'none', opacity: (!from || !to || !depDate) ? 0.5 : 1 }}>
          <Search size={14} /> Find Flights
        </button>
      </div>
    );
  }

  /* ── Full hero search form ───────────────────────────────── */
  const canSearch = !!(from && to && depDate);

  return (
    <div style={{ width: '100%' }}>

      {/* ── Row 1: trip type + options ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>

        {/* Trip type pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: 4, borderRadius: 14, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
          {(['return', 'one-way'] as const).map(t => (
            <button key={t} onClick={() => setTripType(t)}
              style={{ padding: '7px 20px', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s', background: tripType === t ? '#C9A84C' : 'transparent', color: tripType === t ? '#0A0E1A' : '#8A9BB8', border: 'none' }}>
              {t === 'return' ? '⇄ Round Trip' : '→ One Way'}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {/* Passengers + Class pill */}
          <div style={{ position: 'relative' }}>
            <PaxClassSelector
              passengers={passengers} setPassengers={setPassengers}
              cabinClass={cabinClass} setCabinClass={setCabinClass}
              pill
            />
          </div>
          <p style={{ color: '#3A4A62', fontSize: 12 }}>Taxes &amp; fees included</p>
        </div>
      </div>

      {/* ── Row 2: search fields + button ── */}
      <div style={{ display: 'flex', alignItems: 'stretch', borderRadius: 20, background: 'rgba(11,16,28,0.95)', border: '1px solid rgba(30,45,69,0.9)', backdropFilter: 'blur(24px)', boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}>

        {/* FROM */}
        <div style={{ flex: 1, padding: '18px 20px', minWidth: 0 }}>
          <AirportDropdown value={from} onChange={setFrom} placeholder="Where from?" label="From" exclude={to?.airport.code} />
        </div>

        {/* Swap */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <VDivider />
          <button onClick={swap}
            style={{ width: 34, height: 34, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 4px', cursor: 'pointer', background: 'rgba(201,168,76,0.12)', border: '1.5px solid rgba(201,168,76,0.35)', color: '#C9A84C', flexShrink: 0, transition: 'transform 0.25s' }}
            onMouseEnter={e => (e.currentTarget.style.transform = 'rotate(180deg)')}
            onMouseLeave={e => (e.currentTarget.style.transform = 'rotate(0deg)')}
          >
            <ArrowLeftRight size={13} />
          </button>
          <VDivider />
        </div>

        {/* TO */}
        <div style={{ flex: 1, padding: '18px 20px', minWidth: 0 }}>
          <AirportDropdown value={to} onChange={setTo} placeholder="Where to?" label="To" exclude={from?.airport.code} />
        </div>

        <VDivider />

        {/* DEPARTURE */}
        <div style={{ padding: '18px 20px', flexShrink: 0, minWidth: 130 }}>
          <DateField label="Departure" value={depDate} onChange={setDepDate} min={today} />
        </div>

        {/* RETURN — only for round trip */}
        {tripType === 'return' && (
          <>
            <VDivider />
            <div style={{ padding: '18px 20px', flexShrink: 0, minWidth: 130 }}>
              <DateField label="Return" value={retDate} onChange={setRetDate} min={depDate || today} />
            </div>
          </>
        )}

        {/* SEARCH BUTTON — always visible */}
        <div style={{ padding: 8, flexShrink: 0, display: 'flex', alignItems: 'stretch', marginLeft: 'auto' }}>
          <button onClick={handleSearch} disabled={!canSearch}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5,
              padding: '0 32px', borderRadius: 14, fontWeight: 800, fontSize: 14, cursor: canSearch ? 'pointer' : 'not-allowed',
              background: canSearch ? 'linear-gradient(135deg,#D4A84C,#C9A84C)' : '#0D1525',
              color: canSearch ? '#0A0E1A' : '#2A3A52',
              border: `1px solid ${canSearch ? 'transparent' : '#1A2436'}`,
              minWidth: 100, transition: 'all 0.2s',
              boxShadow: canSearch ? '0 4px 24px rgba(201,168,76,0.4)' : 'none',
            }}>
            <Search size={20} />
            <span style={{ fontSize: 13 }}>Search</span>
          </button>
        </div>
      </div>

      {/* ── Popular routes ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
        <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', color: '#3A4A62', flexShrink: 0 }}>Popular:</p>
        {POPULAR_ROUTES.map(route => (
          <button key={`${route.from}-${route.to}`} type="button" onClick={() => applyPopularRoute(route)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 13px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', color: '#8A9BB8', transition: 'all 0.15s', flexShrink: 0 }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(201,168,76,0.35)'; e.currentTarget.style.color = '#C9A84C'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.color = '#8A9BB8'; }}>
            {route.flag} {route.fromCity} → {route.toCity}
          </button>
        ))}
      </div>
    </div>
  );
}
