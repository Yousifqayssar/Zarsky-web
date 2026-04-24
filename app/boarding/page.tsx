'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plane, Check, Wind, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useApp } from '@/context/AppContext';
import { BookedFlight } from '@/lib/types';

/* ── Config ─────────────────────────────────────────────── */
const COLS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
const ROWS = 32;

const ZONES = [
  { label: 'Business',      rows: [1, 4],  color: '#C9A84C', bg: 'rgba(201,168,76,0.12)',  border: 'rgba(201,168,76,0.4)', extra: 220 },
  { label: 'Extra Legroom', rows: [5, 7],  color: '#4A8FA4', bg: 'rgba(74,143,164,0.1)',   border: 'rgba(74,143,164,0.35)', extra: 45  },
  { label: 'Economy',       rows: [8, 32], color: '#8A9BB8', bg: 'rgba(20,28,42,0.8)',     border: '#1E2D45',              extra: 0   },
];

const SEAT_META: Record<string, { type: string; color: string; desc: string }> = {
  A: { type: 'Window', color: '#4A8FA4', desc: 'Window seat · Great views' },
  B: { type: 'Middle', color: '#4A5A72', desc: 'Middle seat · Center row'  },
  C: { type: 'Aisle',  color: '#8B5CF6', desc: 'Aisle seat · Easy access'  },
  D: { type: 'Aisle',  color: '#8B5CF6', desc: 'Aisle seat · Easy access'  },
  E: { type: 'Middle', color: '#4A5A72', desc: 'Middle seat · Center row'  },
  F: { type: 'Window', color: '#4A8FA4', desc: 'Window seat · Great views' },
};

function getZone(row: number) {
  return ZONES.find(z => row >= z.rows[0] && row <= z.rows[1]) ?? ZONES[2];
}

/* ── Main page ───────────────────────────────────────────── */
export default function BoardingPage() {
  const router = useRouter();
  const { bookedFlights, updateSeat } = useApp();
  const [booked,   setBooked]   = useState<BookedFlight | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [hovering, setHovering] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    const id    = sessionStorage.getItem('boardingBookingId') ?? sessionStorage.getItem('lastBookingId');
    const found = id ? bookedFlights.find(b => b.bookingId === id) : bookedFlights[bookedFlights.length - 1];
    setBooked(found ?? null);
    if (found?.selectedSeat) setSelected(found.selectedSeat);
  }, [bookedFlights]);

  /* deterministic occupied seats based on booking id */
  const occupied = useMemo(() => {
    if (!booked) return new Set<string>();
    const hash = booked.bookingId.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 0);
    const set  = new Set<string>();
    for (let row = 1; row <= ROWS; row++)
      for (const col of COLS)
        if (((hash * row * col.charCodeAt(0)) % 3) === 0) set.add(`${row}${col}`);
    return set;
  }, [booked]);

  const handleConfirm = () => {
    if (!selected || !booked) return;
    updateSeat(booked.bookingId, selected);
    setConfirmed(true);
    setTimeout(() => router.push('/ticket'), 1400);
  };

  if (!booked) return null;

  const selRow   = selected ? parseInt(selected) : null;
  const selCol   = selected ? selected.replace(/\d+/g, '') : null;
  const selZone  = selRow ? getZone(selRow) : null;
  const selMeta  = selCol ? SEAT_META[selCol] : null;

  return (
    <div style={{ background: '#0A0E1A', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />

      {/* Page header */}
      <div style={{ background: 'linear-gradient(180deg,#080C16,#0A0E1A)', borderBottom: '1px solid #1A2236', paddingTop: 80, paddingBottom: 20 }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px' }}>
          <button onClick={() => router.back()}
            style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4A5A72', fontSize: 13, background: 'none', border: 'none', cursor: 'pointer', marginBottom: 16, padding: 0 }}>
            <ArrowLeft size={15} /> Back
          </button>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <p style={{ color: '#C9A84C', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.18em', marginBottom: 6 }}>Seat Selection</p>
              <h1 style={{ color: '#F0F2F8', fontSize: 'clamp(1.4rem,3vw,1.9rem)', fontWeight: 900, lineHeight: 1.1 }}>
                {booked.flight.fromCode} → {booked.flight.toCode}
              </h1>
              <p style={{ color: '#4A5A72', fontSize: 13, marginTop: 5 }}>{booked.flight.airline} · {booked.passengerName}</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 14, background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.2)' }}>
              <Plane size={14} style={{ color: '#C9A84C' }} />
              <span style={{ color: '#C9A84C', fontSize: 13, fontWeight: 600 }}>
                {ROWS * COLS.length - occupied.size} seats available
              </span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, maxWidth: 1100, margin: '0 auto', width: '100%', padding: '28px 24px 64px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24, alignItems: 'flex-start' }}>
          <style>{`@media(max-width:900px){.seat-grid{grid-template-columns:1fr!important;}}`}</style>
          <div className="seat-grid" style={{ display: 'contents' }}>

          {/* ── Seat map ──────────────────────────────────── */}
          <div style={{ borderRadius: 24, background: '#0C1018', border: '1px solid #1A2236', overflow: 'hidden' }}>

            {/* Legend */}
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 16, padding: '16px 24px', borderBottom: '1px solid #141C2A' }}>
              {[
                { color: 'rgba(201,168,76,0.25)', border: '#C9A84C',         label: 'Business'      },
                { color: 'rgba(74,143,164,0.15)', border: '#4A8FA4',         label: 'Extra Legroom' },
                { color: '#0C1420',               border: '#1E2D45',         label: 'Economy'       },
                { color: 'rgba(201,168,76,0.35)', border: '#F5D98A',         label: 'Your Pick'     },
                { color: '#1A1A1A',               border: '#2A2A2A',         label: 'Occupied'      },
              ].map(({ color, border, label }) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <div style={{ width: 18, height: 18, borderRadius: 5, background: color, border: `1.5px solid ${border}` }} />
                  <span style={{ color: '#6A7D99', fontSize: 12 }}>{label}</span>
                </div>
              ))}
            </div>

            <div style={{ padding: '20px 24px', overflowX: 'auto' }}>
              <div style={{ minWidth: 360, maxWidth: 480, margin: '0 auto' }}>

                {/* Aircraft nose */}
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ width: 80, height: 56, margin: '0 auto', borderRadius: '50% 50% 0 0', background: 'linear-gradient(180deg,#1E2D45,#1A2236)', border: '1.5px solid #2A3A55', borderBottom: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 8 }}>
                      <Plane size={20} style={{ color: '#4A5A72' }} />
                    </div>
                    <p style={{ color: '#3A4A62', fontSize: 10, fontWeight: 600, letterSpacing: '0.12em', marginTop: 6, textTransform: 'uppercase' }}>Front</p>
                  </div>
                </div>

                {/* Column headers */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, marginBottom: 8 }}>
                  <div style={{ width: 28 }} />
                  {COLS.map((col, ci) => (
                    <div key={col} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      {ci === 3 && <div style={{ width: 24 }} />}
                      <div style={{ width: 34, textAlign: 'center' }}>
                        <span style={{ color: SEAT_META[col].color, fontSize: 11, fontWeight: 800 }}>{col}</span>
                        <div style={{ fontSize: 8, color: '#3A4A62', marginTop: 1 }}>{SEAT_META[col].type[0]}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Seat rows */}
                <div style={{ maxHeight: 520, overflowY: 'auto', paddingRight: 4 }}>
                  {Array.from({ length: ROWS }, (_, i) => i + 1).map(row => {
                    const zone    = getZone(row);
                    const isExit  = row === 15;
                    const isFirst = ZONES.find(z => z.rows[0] === row);
                    return (
                      <div key={row}>
                        {/* Zone label */}
                        {isFirst && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '10px 0 6px', paddingLeft: 34 }}>
                            <div style={{ flex: 1, height: 1, background: `${zone.color}40` }} />
                            <span style={{ fontSize: 10, fontWeight: 700, color: zone.color, textTransform: 'uppercase', letterSpacing: '0.1em', whiteSpace: 'nowrap' }}>
                              {zone.label} {zone.extra > 0 ? `+$${zone.extra}` : '· Included'}
                            </span>
                            <div style={{ flex: 1, height: 1, background: `${zone.color}40` }} />
                          </div>
                        )}

                        {/* Emergency exit */}
                        {isExit && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '6px 0', paddingLeft: 34 }}>
                            <Wind size={10} style={{ color: '#E8112D' }} />
                            <span style={{ color: '#E8112D', fontSize: 10, fontWeight: 700 }}>Emergency Exit</span>
                            <div style={{ flex: 1, borderTop: '1px dashed rgba(232,17,45,0.25)' }} />
                          </div>
                        )}

                        {/* Seat row */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, marginBottom: 3 }}>
                          <div style={{ width: 28, textAlign: 'right' }}>
                            <span style={{ color: '#2A3A55', fontSize: 10, fontWeight: 600 }}>{row}</span>
                          </div>
                          {COLS.map((col, ci) => {
                            const id         = `${row}${col}`;
                            const isOccupied = occupied.has(id);
                            const isSel      = selected === id;
                            const isHover    = hovering === id;

                            const seatBg = isOccupied ? '#131313'
                              : isSel     ? 'rgba(201,168,76,0.35)'
                              : isHover   ? `${zone.color}25`
                              : zone.bg;

                            const seatBorder = isOccupied ? '#222'
                              : isSel     ? '#F5D98A'
                              : isHover   ? zone.color
                              : zone.border;

                            return (
                              <div key={col} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                {ci === 3 && <div style={{ width: 24 }} />}
                                <motion.button
                                  disabled={isOccupied}
                                  onClick={() => !isOccupied && setSelected(isSel ? null : id)}
                                  onMouseEnter={() => !isOccupied && setHovering(id)}
                                  onMouseLeave={() => setHovering(null)}
                                  whileTap={isOccupied ? {} : { scale: 0.9 }}
                                  style={{
                                    width: 34, height: 30, borderRadius: 7,
                                    border: `1.5px solid ${seatBorder}`,
                                    background: seatBg,
                                    cursor: isOccupied ? 'not-allowed' : 'pointer',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: 8, fontWeight: 700,
                                    color: isSel ? '#C9A84C' : isOccupied ? '#2A2A2A' : '#4A5A72',
                                    transition: 'background 0.12s, border-color 0.12s',
                                    position: 'relative',
                                  }}
                                >
                                  {isSel ? <Check size={11} style={{ color: '#C9A84C' }} /> : isOccupied ? '×' : col}
                                </motion.button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Aircraft tail */}
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
                  <div style={{ width: 60, height: 36, borderRadius: '0 0 50% 50%', background: 'linear-gradient(180deg,#1A2236,#111827)', border: '1.5px solid #2A3A55', borderTop: 'none' }} />
                </div>
              </div>
            </div>
          </div>

          {/* ── Sidebar ───────────────────────────────────── */}
          <div style={{ position: 'sticky', top: 90, display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Flight info */}
            <div style={{ borderRadius: 20, background: '#0E1420', border: '1px solid #1A2236', overflow: 'hidden' }}>
              <div style={{ height: 3, background: `linear-gradient(90deg,${booked.flight.airlineColor},${booked.flight.airlineColor}55)` }} />
              <div style={{ padding: 18 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                  <div style={{ width: 38, height: 38, borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', background: booked.flight.airlineColor + '18', border: `1.5px solid ${booked.flight.airlineColor}40`, flexShrink: 0 }}>
                    <Plane size={15} style={{ color: booked.flight.airlineColor }} />
                  </div>
                  <div>
                    <p style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 14, lineHeight: 1 }}>{booked.flight.airline}</p>
                    <p style={{ color: '#4A5A72', fontSize: 12, marginTop: 3 }}>{booked.passengerName}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderTop: '1px solid #141C2A' }}>
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ color: '#F0F2F8', fontSize: 22, fontWeight: 900, lineHeight: 1 }}>{booked.flight.fromCode}</p>
                    <p style={{ color: '#C9A84C', fontSize: 12, fontWeight: 700, marginTop: 3 }}>{booked.flight.departureTime}</p>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <p style={{ color: '#3A4A62', fontSize: 10 }}>{booked.flight.duration}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <div style={{ width: 24, height: 1, background: '#1E2D45' }} />
                      <Plane size={9} style={{ color: '#4A5A72' }} />
                      <div style={{ width: 24, height: 1, background: '#1E2D45' }} />
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ color: '#F0F2F8', fontSize: 22, fontWeight: 900, lineHeight: 1 }}>{booked.flight.toCode}</p>
                    <p style={{ color: '#C9A84C', fontSize: 12, fontWeight: 700, marginTop: 3 }}>{booked.flight.arrivalTime}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Seat selection panel */}
            <div style={{ borderRadius: 20, background: '#0E1420', border: '1px solid #1A2236', overflow: 'hidden' }}>
              <div style={{ padding: '16px 18px', borderBottom: '1px solid #141C2A' }}>
                <p style={{ color: '#F0F2F8', fontWeight: 800, fontSize: 15 }}>Your Seat</p>
              </div>

              <AnimatePresence mode="wait">
                {selected ? (
                  <motion.div key="selected" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} style={{ padding: 18 }}>

                    {/* Big seat display */}
                    <div style={{ textAlign: 'center', padding: '20px 0 16px', marginBottom: 14, background: 'rgba(201,168,76,0.04)', borderRadius: 16, border: '1px solid rgba(201,168,76,0.15)' }}>
                      <p style={{ color: '#4A5A72', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Selected</p>
                      <p style={{ color: '#C9A84C', fontSize: 52, fontWeight: 900, lineHeight: 1, letterSpacing: '-0.02em' }}>{selected}</p>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 8 }}>
                        <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: `${selZone?.color}18`, color: selZone?.color, border: `1px solid ${selZone?.color}40` }}>
                          {selZone?.label}
                        </span>
                        {selMeta && (
                          <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: `${selMeta.color}14`, color: selMeta.color, border: `1px solid ${selMeta.color}30` }}>
                            {selMeta.type}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Seat features */}
                    {selMeta && (
                      <div style={{ padding: '10px 12px', borderRadius: 12, background: '#0A0E1A', border: '1px solid #141C2A', marginBottom: 14 }}>
                        <p style={{ color: '#6A7D99', fontSize: 12 }}>{selMeta.desc}</p>
                        {(selZone?.extra ?? 0) > 0 && (
                          <p style={{ color: '#C9A84C', fontSize: 13, fontWeight: 700, marginTop: 5 }}>+${selZone?.extra} seat fee</p>
                        )}
                      </div>
                    )}

                    {/* Confirm */}
                    <motion.button
                      onClick={handleConfirm}
                      whileTap={{ scale: 0.97 }}
                      disabled={confirmed}
                      style={{ width: '100%', padding: '14px 0', borderRadius: 14, fontWeight: 800, fontSize: 15, cursor: confirmed ? 'not-allowed' : 'pointer', border: 'none', background: confirmed ? '#1A2236' : 'linear-gradient(135deg,#D4A84C,#C9A84C)', color: confirmed ? '#4A5A72' : '#0A0E1A', boxShadow: confirmed ? 'none' : '0 4px 20px rgba(201,168,76,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                      {confirmed ? (
                        <><Check size={16} /> Seat Confirmed!</>
                      ) : (
                        <>Confirm Seat {selected} <ArrowRight size={15} /></>
                      )}
                    </motion.button>

                    <button onClick={() => setSelected(null)}
                      style={{ width: '100%', marginTop: 10, padding: '10px 0', borderRadius: 12, fontSize: 13, fontWeight: 600, cursor: 'pointer', background: 'none', border: '1px solid #1A2236', color: '#4A5A72' }}>
                      Clear selection
                    </button>
                  </motion.div>
                ) : (
                  <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ padding: '36px 18px', textAlign: 'center' }}>
                    <div style={{ width: 56, height: 56, borderRadius: 16, background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                      <span style={{ fontSize: 24 }}>💺</span>
                    </div>
                    <p style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 14, marginBottom: 6 }}>No seat selected</p>
                    <p style={{ color: '#4A5A72', fontSize: 13, lineHeight: 1.6 }}>Tap any available seat on the map to select it</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Zone pricing guide */}
            <div style={{ borderRadius: 20, background: '#0E1420', border: '1px solid #1A2236', overflow: 'hidden' }}>
              <div style={{ padding: '14px 18px', borderBottom: '1px solid #141C2A' }}>
                <p style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 13 }}>Cabin Zones</p>
              </div>
              <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {ZONES.map(z => (
                  <div key={z.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', borderRadius: 12, background: z.bg, border: `1px solid ${z.border}` }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: z.color, flexShrink: 0 }} />
                      <div>
                        <p style={{ color: '#F0F2F8', fontSize: 12, fontWeight: 700 }}>{z.label}</p>
                        <p style={{ color: '#4A5A72', fontSize: 10, marginTop: 2 }}>Rows {z.rows[0]}–{z.rows[1]}</p>
                      </div>
                    </div>
                    <span style={{ color: z.color, fontWeight: 800, fontSize: 13 }}>
                      {z.extra > 0 ? `+$${z.extra}` : 'Incl.'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
