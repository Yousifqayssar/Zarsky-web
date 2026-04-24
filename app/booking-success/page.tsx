'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle, Star, Plane, ArrowRight, Ticket, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useApp } from '@/context/AppContext';

export default function BookingSuccessPage() {
  const router = useRouter();
  const { bookedFlights } = useApp();
  const [bookingId, setBookingId] = useState('');
  const [countdown, setCountdown] = useState(4);

  useEffect(() => { setBookingId(sessionStorage.getItem('lastBookingId') ?? ''); }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setCountdown(v => (v <= 1 ? 0 : v - 1));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (countdown === 0) router.push('/ticket');
  }, [countdown, router]);

  const last = bookedFlights[bookedFlights.length - 1];

  return (
    <div style={{ background: '#0A0E1A', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />

      {/* Main content — flex-1 pushes footer down */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '100px 24px 60px' }}>
        <div style={{ maxWidth: 560, width: '100%' }}>
          <motion.div
            initial={{ scale: 0.85, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          >
            {/* Success icon */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}>
              <div style={{ position: 'relative', width: 100, height: 100 }}>
                <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: '#4CAF50', opacity: 0.15, animation: 'ping 1.5s cubic-bezier(0,0,0.2,1) infinite' }} />
                <div style={{ position: 'relative', width: 100, height: 100, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(76,175,80,0.12)', border: '2px solid rgba(76,175,80,0.5)' }}>
                  <CheckCircle size={48} style={{ color: '#4CAF50' }} />
                </div>
                <style>{`@keyframes ping{75%,100%{transform:scale(2);opacity:0}}`}</style>
              </div>
            </div>

            {/* Heading */}
            <div style={{ textAlign: 'center', marginBottom: 28 }}>
              <h1 style={{ color: '#F0F2F8', fontSize: 'clamp(2rem,5vw,2.8rem)', fontWeight: 900, lineHeight: 1.1, marginBottom: 12 }}>
                Booking Confirmed!
              </h1>
              {last && (
                <p style={{ color: '#8A9BB8', fontSize: 16, lineHeight: 1.6 }}>
                  Your flight to{' '}
                  <span style={{ color: '#F0F2F8', fontWeight: 700 }}>{last.flight.toCity}</span>{' '}
                  is all set. Have a great trip!
                </p>
              )}
            </div>

            {/* Booking ID badge */}
            {bookingId && (
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '12px 24px', borderRadius: 16, background: '#0E1420', border: '1px solid #1E2D45' }}>
                  <Plane size={15} style={{ color: '#C9A84C' }} />
                  <span style={{ color: '#8A9BB8', fontSize: 13 }}>Booking ID</span>
                  <span style={{ color: '#C9A84C', fontWeight: 800, fontFamily: 'monospace', fontSize: 15, letterSpacing: '0.05em' }}>{bookingId}</span>
                </div>
              </div>
            )}

            {/* Flight summary card */}
            {last && (
              <div style={{ borderRadius: 20, overflow: 'hidden', marginBottom: 24, background: '#0E1420', border: '1px solid #1E2D45' }}>
                <div style={{ height: 3, background: 'linear-gradient(90deg,#4CAF50,#81C784,#4CAF50)' }} />
                <div style={{ padding: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', background: last.flight.airlineColor + '22', border: `2px solid ${last.flight.airlineColor}` }}>
                      <Plane size={18} style={{ color: last.flight.airlineColor }} />
                    </div>
                    <div>
                      <p style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 15 }}>{last.flight.airline}</p>
                      <p style={{ color: '#4A5A72', fontSize: 13 }}>{last.passengerName}</p>
                    </div>
                    <div style={{ marginLeft: 'auto' }}>
                      <span style={{ padding: '5px 14px', borderRadius: 20, fontSize: 12, fontWeight: 700, background: 'rgba(76,175,80,0.12)', color: '#4CAF50', border: '1px solid rgba(76,175,80,0.25)' }}>✓ Confirmed</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ color: '#F0F2F8', fontSize: 32, fontWeight: 900, lineHeight: 1 }}>{last.flight.fromCode}</p>
                      <p style={{ color: '#C9A84C', fontWeight: 700, marginTop: 4 }}>{last.flight.departureTime}</p>
                      <p style={{ color: '#4A5A72', fontSize: 12 }}>{last.flight.fromCity}</p>
                    </div>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                      <p style={{ color: '#3A4A62', fontSize: 12 }}>{last.flight.duration}</p>
                      <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, height: 1, background: '#1E2D45' }} />
                        <Plane size={13} style={{ color: '#4A8FA4' }} />
                        <div style={{ flex: 1, height: 1, background: '#1E2D45' }} />
                      </div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ color: '#F0F2F8', fontSize: 32, fontWeight: 900, lineHeight: 1 }}>{last.flight.toCode}</p>
                      <p style={{ color: '#C9A84C', fontWeight: 700, marginTop: 4 }}>{last.flight.arrivalTime}</p>
                      <p style={{ color: '#4A5A72', fontSize: 12 }}>{last.flight.toCity}</p>
                    </div>
                  </div>

                  <div style={{ height: 1, background: '#1A2236', margin: '20px 0' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Calendar size={14} style={{ color: '#4A5A72' }} />
                      <span style={{ color: '#4A5A72', fontSize: 13 }}>{last.bookingDate}</span>
                    </div>
                    <span style={{ color: '#C9A84C', fontSize: 22, fontWeight: 900 }}>${last.flight.price}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Points earned */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '14px 24px', borderRadius: 16, background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.2)', marginBottom: 28 }}>
              <Star size={18} style={{ color: '#C9A84C' }} fill="#C9A84C" />
              <span style={{ color: '#C9A84C', fontWeight: 700, fontSize: 15 }}>+100 SkyZar Points Earned!</span>
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <button onClick={() => router.push('/ticket')}
                style={{ width: '100%', padding: '16px', borderRadius: 16, fontWeight: 800, fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer', background: 'linear-gradient(135deg,#D4A84C,#C9A84C)', color: '#0A0E1A', border: 'none', boxShadow: '0 4px 20px rgba(201,168,76,0.3)' }}>
                <Ticket size={17} /> View E-Ticket
                <span style={{ marginLeft: 4, padding: '2px 8px', borderRadius: 10, background: 'rgba(0,0,0,0.18)', fontSize: 12, fontWeight: 700 }}>
                  {countdown > 0 ? `${countdown}s` : '✓'}
                </span>
              </button>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <button onClick={() => router.push('/my-bookings')}
                  style={{ padding: '14px', borderRadius: 16, fontWeight: 700, fontSize: 14, cursor: 'pointer', background: '#0E1420', border: '1px solid #1E2D45', color: '#F0F2F8' }}>
                  My Bookings
                </button>
                <button onClick={() => router.push('/flights')}
                  style={{ padding: '14px', borderRadius: 16, fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: 'pointer', background: '#0E1420', border: '1px solid #1E2D45', color: '#F0F2F8' }}>
                  Search More <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
