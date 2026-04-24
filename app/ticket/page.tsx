'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plane, Download, CreditCard, Wallet, CheckCircle, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useApp } from '@/context/AppContext';
import { BookedFlight } from '@/lib/types';

/* ── Realistic QR code (21×21 with finder patterns) ────── */
function QRCode({ data }: { data: string }) {
  const N = 21;

  /* deterministic data hash */
  const hash = data.split('').reduce((a, c, i) => (a ^ (c.charCodeAt(0) << (i % 16))) >>> 0, 0x5A7B9C);
  const hash2 = data.split('').reduce((a, c) => (a * 1664525 + c.charCodeAt(0) + 1013904223) >>> 0, hash);

  /* finder pattern: 7×7 block at a corner offset */
  const finder = (grid: boolean[][], r: number, c: number) => {
    for (let dr = 0; dr < 7; dr++) for (let dc = 0; dc < 7; dc++) {
      const onBorder  = dr === 0 || dr === 6 || dc === 0 || dc === 6;
      const onInner   = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
      grid[r + dr][c + dc] = onBorder || onInner;
    }
  };

  /* build the 21×21 grid */
  const grid: boolean[][] = Array.from({ length: N }, () => Array(N).fill(false));

  /* three finder patterns */
  finder(grid, 0,  0);   /* top-left     */
  finder(grid, 0,  14);  /* top-right    */
  finder(grid, 14, 0);   /* bottom-left  */

  /* timing strips (row 6 and col 6) */
  for (let i = 8; i < 13; i++) {
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
  }

  /* separator quiet zones already false; mark format info areas */
  const reserved = new Set<string>();
  for (let i = 0; i < 9; i++) { reserved.add(`0,${i}`); reserved.add(`${i},0`); }
  for (let i = 0; i < 8; i++) { reserved.add(`0,${N-1-i}`); reserved.add(`${N-1-i},0`); }

  /* fill data area with hash-derived bits */
  let bit = 0;
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    if (reserved.has(`${r},${c}`)) continue;
    /* skip finder + separator zones */
    const inTL = r < 8 && c < 8;
    const inTR = r < 8 && c >= N - 8;
    const inBL = r >= N - 8 && c < 8;
    const timing = r === 6 || c === 6;
    if (inTL || inTR || inBL || timing) continue;
    /* data bit */
    const src  = bit < 32 ? hash : hash2;
    grid[r][c] = !!((src >> (bit % 32)) & 1);
    bit++;
  }

  const CELL = 8; /* px per cell */
  const PAD  = 12;

  return (
    <div style={{ background: '#fff', padding: PAD, borderRadius: 16, display: 'inline-block', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
      <div style={{ position: 'relative', width: N * CELL, height: N * CELL }}>
        {grid.map((row, r) =>
          row.map((on, c) => (
            <div
              key={`${r}-${c}`}
              style={{
                position: 'absolute',
                left:  c * CELL,
                top:   r * CELL,
                width:  CELL - 1,
                height: CELL - 1,
                background: on ? '#0A0E1A' : '#fff',
                borderRadius: on ? 2 : 0,
              }}
            />
          ))
        )}

        {/* Center logo cutout */}
        <div style={{
          position: 'absolute',
          left: '50%', top: '50%',
          transform: 'translate(-50%,-50%)',
          width: 32, height: 32,
          background: '#C9A84C',
          borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 0 3px #fff',
        }}>
          <Plane size={16} style={{ color: '#0A0E1A' }} />
        </div>
      </div>
    </div>
  );
}

/* ── Dashed tear line ───────────────────────────────────── */
function TearLine() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', padding: '0 0' }}>
      <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#0A0E1A', flexShrink: 0, marginLeft: -10 }} />
      <div style={{ flex: 1, borderTop: '2px dashed #1E2D45' }} />
      <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#0A0E1A', flexShrink: 0, marginRight: -10 }} />
    </div>
  );
}

export default function TicketPage() {
  const router = useRouter();
  const { bookedFlights, userProfile } = useApp();
  const [booked, setBooked]     = useState<BookedFlight | null>(null);
  const [payMethod, setPayMethod] = useState<string>('');

  useEffect(() => {
    const id    = sessionStorage.getItem('lastBookingId');
    const found = id ? bookedFlights.find(b => b.bookingId === id) : bookedFlights[bookedFlights.length - 1];
    setBooked(found ?? null);
    setPayMethod(sessionStorage.getItem('paymentMethod') ?? 'card');
  }, [bookedFlights]);

  if (!booked) return (
    <div style={{ background: '#0A0E1A', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <Plane size={48} style={{ color: '#2A3A55', margin: '0 auto 16px' }} />
        <p style={{ color: '#4A5A72', marginBottom: 16 }}>No ticket found.</p>
        <button onClick={() => router.push('/')} style={{ color: '#C9A84C', background: 'none', border: 'none', cursor: 'pointer', fontSize: 14 }}>← Go Home</button>
      </div>
    </div>
  );

  const { flight, bookingId, passengerName, bookingDate, selectedSeat } = booked;
  const qrData = `SKYZAR|${bookingId}|${flight.fromCode}-${flight.toCode}|${flight.departureTime}|${passengerName}`;

  return (
    <div style={{ background: '#0A0E1A', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />

      <div style={{ flex: 1, paddingTop: 96, paddingBottom: 64 }}>
        <div style={{ maxWidth: 680, margin: '0 auto', padding: '0 24px' }}>

          {/* Top actions */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
            <button onClick={() => router.push('/my-bookings')}
              style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#6A7D99', fontSize: 14, background: 'none', border: 'none', cursor: 'pointer' }}>
              <ArrowLeft size={15} /> My Bookings
            </button>
            <button style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 18px', borderRadius: 12, fontSize: 13, fontWeight: 600, cursor: 'pointer', background: '#0E1420', border: '1px solid #1E2D45', color: '#F0F2F8' }}>
              <Download size={13} style={{ color: '#C9A84C' }} /> Save PDF
            </button>
          </div>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>

            {/* ── Ticket card ─────────────────────────────── */}
            <div style={{ borderRadius: 28, overflow: 'hidden', background: '#0E1420', border: `1px solid ${flight.airlineColor}40`, boxShadow: `0 24px 80px rgba(0,0,0,0.5), 0 0 0 1px ${flight.airlineColor}20` }}>

              {/* Airline color bar */}
              <div style={{ height: 4, background: `linear-gradient(90deg,${flight.airlineColor},${flight.airlineColor}88,${flight.airlineColor})` }} />

              {/* Header bar */}
              <div style={{ padding: '18px 28px', background: `linear-gradient(90deg,${flight.airlineColor}10,rgba(201,168,76,0.05))`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #141C2A' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${flight.airlineColor}22`, border: `1.5px solid ${flight.airlineColor}50` }}>
                    <Plane size={16} style={{ color: flight.airlineColor }} />
                  </div>
                  <div>
                    <p style={{ color: '#F0F2F8', fontWeight: 800, fontSize: 16, lineHeight: 1 }}>
                      <span style={{ color: '#F0F2F8' }}>Sky</span><span style={{ color: '#C9A84C' }}>Zar</span>
                    </p>
                    <p style={{ color: '#4A5A72', fontSize: 11, marginTop: 2 }}>Electronic Boarding Pass</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <CheckCircle size={14} style={{ color: '#4CAF50' }} />
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#4CAF50' }}>Confirmed</span>
                </div>
              </div>

              {/* Route hero */}
              <div style={{ padding: '32px 28px 24px', display: 'flex', alignItems: 'center', gap: 20 }}>
                <div style={{ textAlign: 'center', flexShrink: 0 }}>
                  <p style={{ color: '#F0F2F8', fontSize: 56, fontWeight: 900, lineHeight: 1, letterSpacing: '-0.02em' }}>{flight.fromCode}</p>
                  <p style={{ color: '#C9A84C', fontWeight: 700, fontSize: 18, marginTop: 6 }}>{flight.departureTime}</p>
                  <p style={{ color: '#6A7D99', fontSize: 13, marginTop: 4 }}>{flight.fromCity}</p>
                </div>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                  <p style={{ color: '#3A4A62', fontSize: 12, fontWeight: 600 }}>{flight.duration}</p>
                  <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg,#1A2436,#2A3A55)' }} />
                    <div style={{ width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(201,168,76,0.1)', border: '1.5px solid rgba(201,168,76,0.3)' }}>
                      <Plane size={14} style={{ color: '#C9A84C' }} />
                    </div>
                    <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg,#2A3A55,#1A2436)' }} />
                  </div>
                  <p style={{ color: '#3A4A62', fontSize: 11 }}>{flight.stops === 0 ? 'Non-stop' : `${flight.stops} stop`}</p>
                </div>

                <div style={{ textAlign: 'center', flexShrink: 0 }}>
                  <p style={{ color: '#F0F2F8', fontSize: 56, fontWeight: 900, lineHeight: 1, letterSpacing: '-0.02em' }}>{flight.toCode}</p>
                  <p style={{ color: '#C9A84C', fontWeight: 700, fontSize: 18, marginTop: 6 }}>{flight.arrivalTime}</p>
                  <p style={{ color: '#6A7D99', fontSize: 13, marginTop: 4 }}>{flight.toCity}</p>
                </div>
              </div>

              {/* Details grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 1, margin: '0 28px 24px', background: '#141C2A', borderRadius: 16, overflow: 'hidden' }}>
                {[
                  { label: 'Passenger',   value: passengerName },
                  { label: 'Booking Ref', value: bookingId, mono: true },
                  { label: 'Airline',     value: flight.airline },
                  { label: 'Seat',        value: selectedSeat ?? 'TBA at gate' },
                ].map(({ label, value, mono }) => (
                  <div key={label} style={{ padding: '14px 16px', background: '#0C1018' }}>
                    <p style={{ color: '#3A4A62', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>{label}</p>
                    <p style={{ color: '#F0F2F8', fontSize: 13, fontWeight: 700, fontFamily: mono ? 'monospace' : undefined, letterSpacing: mono ? '0.04em' : undefined }}>{value}</p>
                  </div>
                ))}
              </div>

              {/* Payment + date strip */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '0 28px 24px', padding: '12px 16px', borderRadius: 14, background: '#080C14', border: '1px solid #141C2A' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {payMethod === 'wallet'
                    ? <Wallet size={14} style={{ color: '#4CAF50' }} />
                    : <CreditCard size={14} style={{ color: '#4A8FA4' }} />}
                  <span style={{ color: '#6A7D99', fontSize: 13 }}>
                    Paid via <span style={{ color: '#F0F2F8', fontWeight: 600 }}>{payMethod === 'wallet' ? 'SkyZar Wallet' : 'Credit Card'}</span>
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <MapPin size={12} style={{ color: '#4A5A72' }} />
                  <span style={{ color: '#4A5A72', fontSize: 13 }}>{bookingDate}</span>
                  <span style={{ color: '#2A3A55', margin: '0 4px' }}>·</span>
                  <span style={{ color: '#C9A84C', fontSize: 15, fontWeight: 900 }}>${flight.price}</span>
                </div>
              </div>

              {/* Tear line */}
              <TearLine />

              {/* QR + scan section */}
              <div style={{ padding: '28px', background: 'rgba(0,0,0,0.15)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 40, flexWrap: 'wrap' }}>

                  {/* QR code — centered, prominent */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                    <QRCode data={qrData} />
                    <p style={{ color: '#3A4A62', fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em' }}>Scan to board</p>
                  </div>

                  {/* Boarding info */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14, minWidth: 200 }}>
                    <div>
                      <p style={{ color: '#4A5A72', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 5 }}>Booking Reference</p>
                      <p style={{ color: '#C9A84C', fontFamily: 'monospace', fontSize: 22, fontWeight: 900, letterSpacing: '0.06em' }}>{bookingId}</p>
                    </div>
                    <div>
                      <p style={{ color: '#4A5A72', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 5 }}>Route</p>
                      <p style={{ color: '#F0F2F8', fontSize: 15, fontWeight: 700 }}>{flight.fromCity} → {flight.toCity}</p>
                    </div>
                    <div>
                      <p style={{ color: '#4A5A72', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 5 }}>Gate opens</p>
                      <p style={{ color: '#F0F2F8', fontSize: 15, fontWeight: 700 }}>{flight.departureTime}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 10, background: 'rgba(76,175,80,0.1)', border: '1px solid rgba(76,175,80,0.25)', width: 'fit-content' }}>
                      <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#4CAF50', flexShrink: 0 }} />
                      <span style={{ color: '#4CAF50', fontSize: 12, fontWeight: 700 }}>Valid for travel</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 20 }}>
              <button onClick={() => { sessionStorage.setItem('boardingBookingId', booked.bookingId); router.push('/boarding'); }}
                style={{ padding: '15px 0', borderRadius: 16, fontWeight: 700, fontSize: 14, cursor: 'pointer', background: 'linear-gradient(135deg,#D4A84C,#C9A84C)', color: '#0A0E1A', border: 'none', boxShadow: '0 4px 16px rgba(201,168,76,0.3)' }}>
                Select Seat
              </button>
              <button onClick={() => router.push('/flights')}
                style={{ padding: '15px 0', borderRadius: 16, fontWeight: 700, fontSize: 14, cursor: 'pointer', background: '#0E1420', border: '1px solid #1E2D45', color: '#F0F2F8' }}>
                Book Another Flight
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
