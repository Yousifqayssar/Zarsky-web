'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Plane, SlidersHorizontal, ArrowUpDown, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SearchForm from '@/components/ui/SearchForm';
import { generateFlightResults } from '@/lib/flightData';
import { Flight } from '@/lib/types';

const STOPS_OPTIONS: { val: 'all' | '0' | '1+'; label: string }[] = [
  { val: 'all', label: 'Any' },
  { val: '0', label: 'Non-stop' },
  { val: '1+', label: '1+ stops' },
];

function FlightRowSkeleton() {
  return (
    <div style={{ borderRadius: 20, overflow: 'hidden', background: '#0E1420', border: '1px solid #1A2436' }}>
      <div style={{ height: 3, background: '#1A2436' }} />
      <div style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: 180, flexShrink: 0 }}>
          <div className="skeleton-shimmer" style={{ width: 48, height: 48, borderRadius: 14, flexShrink: 0 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="skeleton-shimmer" style={{ height: 12, width: 90, borderRadius: 6 }} />
            <div className="skeleton-shimmer" style={{ height: 10, width: 56, borderRadius: 6 }} />
          </div>
        </div>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ textAlign: 'center' }}>
            <div className="skeleton-shimmer" style={{ height: 28, width: 64, borderRadius: 6, marginBottom: 6 }} />
            <div className="skeleton-shimmer" style={{ height: 10, width: 36, borderRadius: 6, margin: '0 auto' }} />
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <div className="skeleton-shimmer" style={{ height: 1, width: '100%' }} />
            <div className="skeleton-shimmer" style={{ height: 10, width: 48, borderRadius: 6 }} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <div className="skeleton-shimmer" style={{ height: 28, width: 64, borderRadius: 6, marginBottom: 6 }} />
            <div className="skeleton-shimmer" style={{ height: 10, width: 36, borderRadius: 6, margin: '0 auto' }} />
          </div>
        </div>
        <div style={{ width: 140, flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
          <div className="skeleton-shimmer" style={{ height: 28, width: 80, borderRadius: 6 }} />
          <div className="skeleton-shimmer" style={{ height: 40, width: 130, borderRadius: 12 }} />
        </div>
      </div>
    </div>
  );
}

function FlightRow({ flight, onBook, isBestValue }: { flight: Flight; onBook: () => void; isBestValue?: boolean }) {
  const stopLabel = flight.stops === 0 ? 'Non-stop' : `${flight.stops} stop${flight.stops > 1 ? 's' : ''}`;
  const stopColor = flight.stops === 0 ? '#4CAF50' : flight.stops === 1 ? '#C9A84C' : '#E05A6A';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, boxShadow: isBestValue ? '0 12px 40px rgba(201,168,76,0.2)' : '0 8px 32px rgba(0,0,0,0.35)' }}
      style={{
        borderRadius: 20, overflow: 'hidden', position: 'relative',
        background: isBestValue ? 'linear-gradient(135deg,#0F1828,#0E1420)' : '#0E1420',
        border: `1px solid ${isBestValue ? 'rgba(201,168,76,0.35)' : '#1A2436'}`,
        boxShadow: isBestValue ? '0 4px 24px rgba(201,168,76,0.1)' : '0 2px 12px rgba(0,0,0,0.2)',
        transition: 'box-shadow 0.2s, border-color 0.2s',
        cursor: 'default',
      }}
    >
      {/* Airline color top accent */}
      <div style={{ height: 3, background: `linear-gradient(90deg,${flight.airlineColor},${flight.airlineColor}55)` }} />

      {/* Best Value badge */}
      {isBestValue && (
        <div style={{ position: 'absolute', top: 12, right: 16, display: 'flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 20, background: 'linear-gradient(135deg,#D4A84C,#C9A84C)', boxShadow: '0 2px 12px rgba(201,168,76,0.4)' }}>
          <span style={{ fontSize: 11, fontWeight: 800, color: '#0A0E1A' }}>★ Best Value</span>
        </div>
      )}

      <div style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>

        {/* Airline info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, width: 180, flexShrink: 0 }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, background: flight.airlineColor + '18', border: `2px solid ${flight.airlineColor}55`, boxShadow: `0 0 16px ${flight.airlineColor}25` }}>
            <Plane size={18} style={{ color: flight.airlineColor }} />
          </div>
          <div>
            <p style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 14, lineHeight: 1.2 }}>{flight.airline}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 4 }}>
              <span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: stopColor, flexShrink: 0 }} />
              <span style={{ fontSize: 12, color: stopColor, fontWeight: 600 }}>{stopLabel}</span>
            </div>
          </div>
        </div>

        {/* Route */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 12, minWidth: 260 }}>
          {/* Departure */}
          <div style={{ textAlign: 'center', flexShrink: 0 }}>
            <p style={{ color: '#F0F2F8', fontSize: 26, fontWeight: 900, lineHeight: 1 }}>{flight.departureTime}</p>
            <p style={{ color: '#C9A84C', fontSize: 13, fontWeight: 700, marginTop: 4 }}>{flight.fromCode}</p>
            <p style={{ color: '#4A5A72', fontSize: 11, marginTop: 2 }}>{flight.fromCity}</p>
          </div>

          {/* Line + duration */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, minWidth: 80 }}>
            <p style={{ color: '#3A4A62', fontSize: 11, fontWeight: 600 }}>{flight.duration}</p>
            <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg,#1A2436,#2A3A55)' }} />
              <div style={{ width: 26, height: 26, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(74,143,164,0.1)', border: '1px solid rgba(74,143,164,0.25)' }}>
                <Plane size={11} style={{ color: '#4A8FA4' }} />
              </div>
              <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg,#2A3A55,#1A2436)' }} />
            </div>
            {flight.stops > 0 && (
              <p style={{ color: '#4A5A72', fontSize: 10 }}>{flight.stops} stop</p>
            )}
          </div>

          {/* Arrival */}
          <div style={{ textAlign: 'center', flexShrink: 0 }}>
            <p style={{ color: '#F0F2F8', fontSize: 26, fontWeight: 900, lineHeight: 1 }}>{flight.arrivalTime}</p>
            <p style={{ color: '#C9A84C', fontSize: 13, fontWeight: 700, marginTop: 4 }}>{flight.toCode}</p>
            <p style={{ color: '#4A5A72', fontSize: 11, marginTop: 2 }}>{flight.toCity}</p>
          </div>
        </div>

        {/* Amenity badges */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0 }}>
          {[
            { label: '✈ Carry-on', bg: 'rgba(74,143,164,0.1)', color: '#4A8FA4', border: 'rgba(74,143,164,0.2)' },
            { label: '🍽 Meal',    bg: 'rgba(76,175,80,0.08)', color: '#4CAF50',  border: 'rgba(76,175,80,0.2)'  },
          ].map(a => (
            <span key={a.label} style={{ fontSize: 11, fontWeight: 600, padding: '5px 10px', borderRadius: 8, background: a.bg, color: a.color, border: `1px solid ${a.border}`, whiteSpace: 'nowrap' }}>{a.label}</span>
          ))}
        </div>

        {/* Price + CTA */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flexShrink: 0, minWidth: 140 }}>
          <div style={{ textAlign: 'right' }}>
            <p style={{ color: '#3A4A62', fontSize: 11, marginBottom: 2 }}>per person</p>
            <p style={{ color: '#C9A84C', fontSize: 30, fontWeight: 900, lineHeight: 1 }}>${flight.price}</p>
            <p style={{ color: '#3A4A62', fontSize: 11, marginTop: 2 }}>incl. taxes</p>
          </div>
          <motion.button
            onClick={onBook}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            style={{
              width: '100%', padding: '12px 0', borderRadius: 14, fontWeight: 800, fontSize: 14,
              cursor: 'pointer', border: 'none',
              background: isBestValue
                ? 'linear-gradient(135deg,#D4A84C,#C9A84C)'
                : 'linear-gradient(135deg,#1E3050,#162440)',
              color: isBestValue ? '#0A0E1A' : '#C9A84C',
              boxShadow: isBestValue
                ? '0 4px 20px rgba(201,168,76,0.4)'
                : '0 2px 12px rgba(0,0,0,0.3)',
              outline: isBestValue ? 'none' : '1px solid rgba(201,168,76,0.25)',
            } as React.CSSProperties}
          >
            {isBestValue ? '★ Select Flight' : 'Select Flight'}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

function FlightsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const fromCode = searchParams.get('from') ?? '';
  const toCode = searchParams.get('to') ?? '';
  const fromCity = searchParams.get('fromCity') ?? '';
  const toCity = searchParams.get('toCity') ?? '';
  const fromAirport = searchParams.get('fromAirport') ?? '';
  const toAirport = searchParams.get('toAirport') ?? '';
  const depDate = searchParams.get('dep') ?? '';

  const airlineParam = searchParams.get('airline') ?? '';

  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(false);
  const [isDefault, setIsDefault] = useState(false);
  const [maxPrice, setMaxPrice] = useState(2000);
  const [stopsFilter, setStopsFilter] = useState<'all' | '0' | '1+'>('all');
  const [sortBy, setSortBy] = useState<'price' | 'duration'>('price');
  const [selectedAirlines, setSelectedAirlines] = useState<Set<string>>(
    airlineParam ? new Set([airlineParam]) : new Set()
  );

  const POPULAR_ROUTES = [
    { from: 'JFK', to: 'DXB', fromCity: 'New York',    toCity: 'Dubai',     fromAirport: 'JFK Airport',        toAirport: 'Dubai Intl'        },
    { from: 'LHR', to: 'NRT', fromCity: 'London',      toCity: 'Tokyo',     fromAirport: 'Heathrow',            toAirport: 'Narita'            },
    { from: 'CDG', to: 'SIN', fromCity: 'Paris',       toCity: 'Singapore', fromAirport: 'Charles de Gaulle',   toAirport: 'Changi'            },
    { from: 'FRA', to: 'IST', fromCity: 'Frankfurt',   toCity: 'Istanbul',  fromAirport: 'Frankfurt Airport',   toAirport: 'Istanbul Airport'  },
    { from: 'LAX', to: 'LHR', fromCity: 'Los Angeles', toCity: 'London',    fromAirport: 'LAX',                 toAirport: 'Heathrow'          },
    { from: 'DXB', to: 'CDG', fromCity: 'Dubai',       toCity: 'Paris',     fromAirport: 'Dubai Intl',          toAirport: 'Charles de Gaulle' },
    { from: 'SIN', to: 'SYD', fromCity: 'Singapore',   toCity: 'Sydney',    fromAirport: 'Changi',              toAirport: 'Sydney Kingsford'  },
    { from: 'IST', to: 'JFK', fromCity: 'Istanbul',    toCity: 'New York',  fromAirport: 'Istanbul Airport',    toAirport: 'JFK Airport'       },
  ];

  const DEST_ORIGINS = [
    { from: 'JFK', fromCity: 'New York',    fromAirport: 'JFK Airport'        },
    { from: 'LHR', fromCity: 'London',      fromAirport: 'Heathrow'           },
    { from: 'CDG', fromCity: 'Paris',       fromAirport: 'Charles de Gaulle'  },
    { from: 'FRA', fromCity: 'Frankfurt',   fromAirport: 'Frankfurt Airport'  },
    { from: 'LAX', fromCity: 'Los Angeles', fromAirport: 'LAX'                },
    { from: 'DXB', fromCity: 'Dubai',       fromAirport: 'Dubai Intl'         },
  ];

  useEffect(() => {
    // Airline-only browse
    if (airlineParam && !fromCode && !toCode) {
      setIsDefault(false);
      setLoading(true);
      setTimeout(() => {
        const all = POPULAR_ROUTES.flatMap(r =>
          generateFlightResults(r.from, r.to, r.fromAirport, r.toAirport, r.fromCity, r.toCity, 3)
        );
        setFlights(all);
        setLoading(false);
      }, 700);
      return;
    }
    // Destination-only (from Top Destinations cards) — generate flights from multiple origins
    if (toCode && !fromCode) {
      setIsDefault(false);
      setLoading(true);
      setTimeout(() => {
        const destAirport = toAirport || `${toCity} Airport`;
        const origins = DEST_ORIGINS.filter(o => o.from !== toCode);
        const all = origins.flatMap(o =>
          generateFlightResults(o.from, toCode, o.fromAirport, destAirport, o.fromCity, toCity, 3)
        );
        setFlights(all);
        setLoading(false);
      }, 700);
      return;
    }
    // No search criteria — show popular general flights
    if (!fromCode || !toCode) {
      setIsDefault(true);
      setLoading(true);
      setTimeout(() => {
        const all = POPULAR_ROUTES.flatMap(r =>
          generateFlightResults(r.from, r.to, r.fromAirport, r.toAirport, r.fromCity, r.toCity, 2)
        );
        setFlights(all);
        setLoading(false);
      }, 700);
      return;
    }
    // Normal route search
    setIsDefault(false);
    setLoading(true);
    setTimeout(() => {
      const results = generateFlightResults(
        fromCode, toCode,
        fromAirport || `${fromCity} Airport`,
        toAirport || `${toCity} Airport`,
        fromCity, toCity, 14
      );
      setFlights(results);
      setLoading(false);
    }, 700);
  }, [fromCode, toCode, fromCity, toCity, fromAirport, toAirport, airlineParam]);

  const allAirlines = [...new Set(flights.map(f => f.airline))];

  const filtered = flights
    .filter(f => f.price <= maxPrice)
    .filter(f => stopsFilter === 'all' || (stopsFilter === '0' ? f.stops === 0 : f.stops > 0))
    .filter(f => selectedAirlines.size === 0 || selectedAirlines.has(f.airline))
    .sort((a, b) => sortBy === 'price' ? a.price - b.price : parseInt(a.duration) - parseInt(b.duration));

  const cheapestId = filtered.length > 0 ? filtered.reduce((a, b) => a.price < b.price ? a : b).id : null;

  const handleBook = (flight: Flight) => {
    sessionStorage.setItem('selectedFlight', JSON.stringify(flight));
    router.push('/flight');
  };

  const toggleAirline = (airline: string) => {
    setSelectedAirlines(prev => {
      const next = new Set(prev);
      next.has(airline) ? next.delete(airline) : next.add(airline);
      return next;
    });
  };

  return (
    <div style={{ background: '#0A0E1A', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />

      {/* ── Search strip ─────────────────────────────────────────── */}
      <div style={{ background: 'linear-gradient(180deg,#080C16,#0A0E1A)', borderBottom: '1px solid #1A2236', paddingTop: 80, paddingBottom: 24 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
          {/* Route label */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <Plane size={14} style={{ color: '#C9A84C' }} />
            <p style={{ color: '#C9A84C', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em' }}>
              {isDefault
                ? 'Popular Flights Available Now'
                : airlineParam && !fromCode
                ? `Browsing ${airlineParam} Flights`
                : toCode && !fromCode
                ? `Flights to ${toCity || toCode}`
                : `${fromCity || fromCode} → ${toCity || toCode}`}
            </p>
            {depDate && !isDefault && (
              <span style={{ color: '#4A5A72', fontSize: 12 }}>
                · {new Date(depDate + 'T00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              </span>
            )}
          </div>
          <SearchForm compact />
        </div>
      </div>

      {/* ── Main content (grows to push footer down) ─────────────── */}
      <div style={{ flex: 1, maxWidth: 1200, margin: '0 auto', width: '100%', padding: '32px 24px' }}>
        <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>

            {/* ── Sidebar ─────────────────────────────────────────── */}
            <aside style={{ width: 240, flexShrink: 0, display: 'none' }} className="lg-sidebar">
              <style>{`.lg-sidebar { display: none; } @media(min-width:1024px){.lg-sidebar{display:block!important;}}`}</style>
              <div style={{ borderRadius: 20, padding: 20, position: 'sticky', top: 90, background: '#0E1420', border: '1px solid #1E2D45' }}>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <SlidersHorizontal size={15} style={{ color: '#C9A84C' }} />
                    <span style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 15 }}>Filters</span>
                  </div>
                  <button
                    onClick={() => { setMaxPrice(2000); setStopsFilter('all'); setSelectedAirlines(new Set()); }}
                    style={{ color: '#C9A84C', fontSize: 12, fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                    Reset all
                  </button>
                </div>

                {/* Price slider */}
                <div style={{ marginBottom: 24, paddingBottom: 24, borderBottom: '1px solid #1A2236' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                    <span style={{ color: '#8A9BB8', fontSize: 13, fontWeight: 600 }}>Max Price</span>
                    <span style={{ color: '#C9A84C', fontSize: 14, fontWeight: 800 }}>${maxPrice}</span>
                  </div>
                  <input type="range" min={150} max={2000} step={50} value={maxPrice}
                    onChange={e => setMaxPrice(Number(e.target.value))}
                    style={{ width: '100%', accentColor: '#C9A84C' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                    <span style={{ color: '#3A4A62', fontSize: 11 }}>$150</span>
                    <span style={{ color: '#3A4A62', fontSize: 11 }}>$2,000</span>
                  </div>
                </div>

                {/* Stops */}
                <div style={{ marginBottom: 24, paddingBottom: 24, borderBottom: '1px solid #1A2236' }}>
                  <p style={{ color: '#8A9BB8', fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Stops</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {STOPS_OPTIONS.map(({ val, label }) => (
                      <button key={val} onClick={() => setStopsFilter(val)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
                          borderRadius: 12, fontSize: 13, textAlign: 'left', cursor: 'pointer',
                          background: stopsFilter === val ? 'rgba(201,168,76,0.1)' : 'transparent',
                          border: `1px solid ${stopsFilter === val ? 'rgba(201,168,76,0.4)' : 'rgba(42,58,85,0.5)'}`,
                          color: stopsFilter === val ? '#C9A84C' : '#8A9BB8',
                          fontWeight: stopsFilter === val ? 700 : 400,
                        }}>
                        <div style={{
                          width: 16, height: 16, borderRadius: '50%', flexShrink: 0,
                          border: `2px solid ${stopsFilter === val ? '#C9A84C' : '#2A3A55'}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          {stopsFilter === val && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#C9A84C' }} />}
                        </div>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Airlines */}
                {allAirlines.length > 0 && (
                  <div>
                    <p style={{ color: '#8A9BB8', fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Airlines</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {allAirlines.map(airline => (
                        <button key={airline} onClick={() => toggleAirline(airline)}
                          style={{
                            display: 'flex', alignItems: 'center', gap: 10, padding: '7px 4px',
                            fontSize: 13, textAlign: 'left', cursor: 'pointer',
                            background: 'none', border: 'none',
                            color: selectedAirlines.has(airline) ? '#F0F2F8' : '#8A9BB8',
                          }}>
                          <div style={{
                            width: 16, height: 16, borderRadius: 4, flexShrink: 0,
                            border: `1.5px solid ${selectedAirlines.has(airline) ? '#C9A84C' : '#2A3A55'}`,
                            background: selectedAirlines.has(airline) ? '#C9A84C' : 'transparent',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}>
                            {selectedAirlines.has(airline) && <span style={{ fontSize: 10, fontWeight: 900, color: '#0A0E1A', lineHeight: 1 }}>✓</span>}
                          </div>
                          {airline}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </aside>

            {/* ── Results column ───────────────────────────────────── */}
            <div style={{ flex: 1, minWidth: 0 }}>

              {/* Results header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
                <div>
                  <h2 style={{ color: '#F0F2F8', fontSize: 20, fontWeight: 900, lineHeight: 1.2 }}>
                    {isDefault
                      ? 'Popular Flights'
                      : airlineParam && !fromCode
                      ? `${airlineParam} Flights`
                      : toCode && !fromCode
                      ? `Flights to ${toCity || toCode}`
                      : `${fromCity || fromCode} → ${toCity || toCode}`}
                  </h2>
                  <p style={{ color: '#4A5A72', fontSize: 13, marginTop: 4 }}>
                    {loading
                      ? 'Searching best fares across airlines...'
                      : isDefault
                      ? `${filtered.length} flights across popular routes`
                      : toCode && !fromCode
                      ? `${filtered.length} flights available to ${toCity || toCode}`
                      : `${filtered.length} flight${filtered.length !== 1 ? 's' : ''} found`}
                    {depDate && !loading && !isDefault && ` · ${new Date(depDate + 'T00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`}
                  </p>
                </div>

                {/* Sort + active filter pills */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  {selectedAirlines.size > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 20, background: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.3)' }}>
                      <span style={{ color: '#C9A84C', fontSize: 12, fontWeight: 600 }}>{[...selectedAirlines].join(', ')}</span>
                      <button onClick={() => setSelectedAirlines(new Set())} style={{ color: '#C9A84C', fontSize: 14, lineHeight: 1, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>×</button>
                    </div>
                  )}
                  <button onClick={() => setSortBy(v => v === 'price' ? 'duration' : 'price')}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8, padding: '9px 18px',
                      borderRadius: 12, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                      background: '#0E1420', border: '1px solid #1E2D45', color: '#F0F2F8',
                    }}>
                    <ArrowUpDown size={13} style={{ color: '#C9A84C' }} />
                    {sortBy === 'price' ? 'Cheapest first' : 'Fastest first'}
                  </button>
                </div>
              </div>

              {/* Flight list */}
              {loading ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {Array.from({ length: 6 }).map((_, i) => <FlightRowSkeleton key={i} />)}
                </div>
              ) : filtered.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '80px 24px' }}>
                  <Plane size={48} style={{ color: '#1E2D45', margin: '0 auto 16px' }} />
                  <p style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 17, marginBottom: 8 }}>No flights match your filters</p>
                  <p style={{ color: '#4A5A72', fontSize: 14 }}>Try widening the price range or removing a stop filter.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {filtered.map(f => (
                    <FlightRow key={f.id} flight={f} onBook={() => handleBook(f)} isBestValue={f.id === cheapestId} />
                  ))}
                </div>
              )}
            </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default function FlightsPage() {
  return <Suspense><FlightsContent /></Suspense>;
}
