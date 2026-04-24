'use client';

import { useRouter } from 'next/navigation';
import { Plane, Ticket, Search, Calendar, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useApp } from '@/context/AppContext';
import { BookedFlight } from '@/lib/types';

function BoardingBadge({ depTime }: { depTime: string }) {
  const now = new Date();
  const [h, m] = depTime.split(':').map(Number);
  const dep = new Date(); dep.setHours(h, m, 0, 0);
  if (dep < now) dep.setDate(dep.getDate() + 1);
  const diffSec = (dep.getTime() - now.getTime()) / 1000;
  const hrs = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);

  if (diffSec <= 0) return (
    <span style={{ fontSize: 11, padding: '4px 10px', borderRadius: 20, background: '#111827', color: '#4A5A72', fontWeight: 600 }}>Departed</span>
  );
  if (diffSec <= 3 * 3600) return (
    <span style={{ fontSize: 11, padding: '4px 10px', borderRadius: 20, background: 'rgba(76,175,80,0.12)', color: '#4CAF50', fontWeight: 700, border: '1px solid rgba(76,175,80,0.25)' }}>🟢 Boarding Open</span>
  );
  return (
    <span style={{ fontSize: 11, padding: '4px 10px', borderRadius: 20, background: 'rgba(201,168,76,0.1)', color: '#C9A84C', fontWeight: 600, border: '1px solid rgba(201,168,76,0.25)' }}>
      Boarding in {hrs}h {mins}m
    </span>
  );
}

function BookingCard({ booked, onTicket, onBoard }: { booked: BookedFlight; onTicket: () => void; onBoard: () => void }) {
  const { flight, passengerName, bookingDate, bookingId, selectedSeat } = booked;
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ borderRadius: 20, overflow: 'hidden', background: '#0E1420', border: '1px solid #1E2D45' }}
      whileHover={{ borderColor: 'rgba(201,168,76,0.25)' }}
    >
      {/* Airline color top bar */}
      <div style={{ height: 3, background: `linear-gradient(90deg,${flight.airlineColor},${flight.airlineColor}88)` }} />

      <div style={{ padding: 24 }}>
        {/* Top row: airline info + status */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', background: flight.airlineColor + '22', border: `2px solid ${flight.airlineColor}`, flexShrink: 0 }}>
              <Plane size={20} style={{ color: flight.airlineColor }} />
            </div>
            <div>
              <p style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 16 }}>{flight.airline}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                <Calendar size={11} style={{ color: '#4A5A72' }} />
                <p style={{ color: '#4A5A72', fontSize: 12 }}>{bookingDate}</p>
                <span style={{ color: '#2A3A55' }}>·</span>
                <p style={{ color: '#4A5A72', fontSize: 12, fontFamily: 'monospace' }}>{bookingId}</p>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11, padding: '4px 10px', borderRadius: 20, background: 'rgba(76,175,80,0.12)', color: '#4CAF50', fontWeight: 700, border: '1px solid rgba(76,175,80,0.25)' }}>✓ Confirmed</span>
            <BoardingBadge depTime={flight.departureTime} />
          </div>
        </div>

        {/* Route */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '20px 0', borderTop: '1px solid #1A2236', borderBottom: '1px solid #1A2236', marginBottom: 20 }}>
          <div style={{ textAlign: 'center', minWidth: 64 }}>
            <p style={{ color: '#F0F2F8', fontSize: 28, fontWeight: 900, lineHeight: 1 }}>{flight.fromCode}</p>
            <p style={{ color: '#C9A84C', fontWeight: 700, marginTop: 6, fontSize: 15 }}>{flight.departureTime}</p>
            <p style={{ color: '#4A5A72', fontSize: 12, marginTop: 2 }}>{flight.fromCity}</p>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <p style={{ color: '#3A4A62', fontSize: 12 }}>{flight.duration}</p>
            <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ flex: 1, height: 1, background: '#1E2D45' }} />
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(74,143,164,0.1)', border: '1px solid rgba(74,143,164,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Plane size={11} style={{ color: '#4A8FA4' }} />
              </div>
              <div style={{ flex: 1, height: 1, background: '#1E2D45' }} />
            </div>
            <p style={{ color: '#3A4A62', fontSize: 11 }}>{flight.stops === 0 ? 'Non-stop' : `${flight.stops} stop`}</p>
          </div>

          <div style={{ textAlign: 'center', minWidth: 64 }}>
            <p style={{ color: '#F0F2F8', fontSize: 28, fontWeight: 900, lineHeight: 1 }}>{flight.toCode}</p>
            <p style={{ color: '#C9A84C', fontWeight: 700, marginTop: 6, fontSize: 15 }}>{flight.arrivalTime}</p>
            <p style={{ color: '#4A5A72', fontSize: 12, marginTop: 2 }}>{flight.toCity}</p>
          </div>

          {/* Price */}
          <div style={{ textAlign: 'right', marginLeft: 'auto', flexShrink: 0 }}>
            <p style={{ color: '#3A4A62', fontSize: 11, marginBottom: 4 }}>Total paid</p>
            <p style={{ color: '#C9A84C', fontSize: 24, fontWeight: 900 }}>${flight.price}</p>
            <p style={{ color: '#4A5A72', fontSize: 12, marginTop: 2 }}>{passengerName}</p>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button onClick={onTicket}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 12, fontSize: 13, fontWeight: 600, cursor: 'pointer', background: '#111827', border: '1px solid #1E2D45', color: '#F0F2F8' }}>
            <Ticket size={14} style={{ color: '#C9A84C' }} /> View E-Ticket
          </button>

          {selectedSeat ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 12, fontSize: 13, fontWeight: 600, background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.25)', color: '#C9A84C' }}>
              💺 Seat {selectedSeat}
            </div>
          ) : (
            <button onClick={onBoard}
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: 'pointer', background: 'linear-gradient(135deg,#D4A84C,#C9A84C)', color: '#0A0E1A', border: 'none' }}>
              Select Seat <ChevronRight size={13} />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function MyBookingsPage() {
  const router = useRouter();
  const { bookedFlights, user } = useApp();

  if (!user) { router.replace('/login'); return null; }

  const handleTicket = (b: BookedFlight) => { sessionStorage.setItem('lastBookingId', b.bookingId); router.push('/ticket'); };
  const handleBoard = (b: BookedFlight) => { sessionStorage.setItem('boardingBookingId', b.bookingId); router.push('/boarding'); };

  return (
    <div style={{ background: '#0A0E1A', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />

      {/* Page header strip */}
      <div style={{ background: 'linear-gradient(180deg,#080C16,#0A0E1A)', borderBottom: '1px solid #1A2236', paddingTop: 80, paddingBottom: 28 }}>
        <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px' }}>
          <p style={{ color: '#C9A84C', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.18em', marginBottom: 10 }}>
            My Account
          </p>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1 style={{ color: '#F0F2F8', fontSize: 'clamp(1.6rem,4vw,2.2rem)', fontWeight: 900, lineHeight: 1.1 }}>My Bookings</h1>
              <p style={{ color: '#4A5A72', fontSize: 14, marginTop: 6 }}>
                {bookedFlights.length} booking{bookedFlights.length !== 1 ? 's' : ''} found
              </p>
            </div>
            <button onClick={() => router.push('/flights')}
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '11px 22px', borderRadius: 14, fontWeight: 700, fontSize: 14, cursor: 'pointer', background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.25)', color: '#C9A84C' }}>
              <Search size={15} /> Book New Flight
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, maxWidth: 900, margin: '0 auto', width: '100%', padding: '32px 24px' }}>
        {bookedFlights.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 24px', borderRadius: 24, background: '#0E1420', border: '1px solid #1E2D45' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 80, height: 80, borderRadius: 24, background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.12)', marginBottom: 24 }}>
              <Plane size={36} style={{ color: '#2A3A55' }} />
            </div>
            <p style={{ color: '#F0F2F8', fontSize: 20, fontWeight: 800, marginBottom: 10 }}>No bookings yet</p>
            <p style={{ color: '#4A5A72', fontSize: 15, marginBottom: 32 }}>Book your first flight and it will appear here.</p>
            <button onClick={() => router.push('/flights')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 32px', borderRadius: 16, fontWeight: 700, fontSize: 15, cursor: 'pointer', background: 'linear-gradient(135deg,#D4A84C,#C9A84C)', color: '#0A0E1A', border: 'none', boxShadow: '0 4px 20px rgba(201,168,76,0.3)' }}>
              <Search size={16} /> Search Flights
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[...bookedFlights].reverse().map((b, i) => (
              <motion.div key={b.bookingId} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                <BookingCard booked={b} onTicket={() => handleTicket(b)} onBoard={() => handleBoard(b)} />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
