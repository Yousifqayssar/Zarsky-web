'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plane, Clock, ChevronRight, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Flight } from '@/lib/types';

const STEPS = ['Select Flight', 'Payment', 'Passenger Info', 'Confirmation'];

function StepBar({ current }: { current: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 36 }}>
      {STEPS.map((label, i) => (
        <div key={label} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : 'none' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 13, fontWeight: 800,
              background: i === current ? '#C9A84C' : i < current ? 'rgba(201,168,76,0.25)' : '#0E1420',
              color: i === current ? '#0A0E1A' : i < current ? '#C9A84C' : '#3A4A62',
              border: `2px solid ${i === current ? '#C9A84C' : i < current ? 'rgba(201,168,76,0.4)' : '#1E2D45'}`,
              flexShrink: 0,
            }}>
              {i < current ? '✓' : i + 1}
            </div>
            <span style={{ fontSize: 11, fontWeight: 600, color: i === current ? '#F0F2F8' : '#3A4A62', whiteSpace: 'nowrap' }}>
              {label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div style={{ flex: 1, height: 2, margin: '0 8px', marginBottom: 20, background: i < current ? 'rgba(201,168,76,0.4)' : '#1E2D45', borderRadius: 2 }} />
          )}
        </div>
      ))}
    </div>
  );
}

export default function FlightDetailPage() {
  const router = useRouter();
  const [flight, setFlight] = useState<Flight | null>(null);
  const [flightClass, setFlightClass] = useState<'Economy' | 'Business'>('Economy');
  const [countdown, setCountdown] = useState('');

  useEffect(() => {
    const stored = sessionStorage.getItem('selectedFlight');
    if (stored) setFlight(JSON.parse(stored));
    else router.replace('/flights');
  }, [router]);

  useEffect(() => {
    if (!flight) return;
    const calc = () => {
      const now = new Date();
      const [h, m] = flight.departureTime.split(':').map(Number);
      const dep = new Date(); dep.setHours(h, m, 0, 0);
      if (dep < now) dep.setDate(dep.getDate() + 1);
      const diff = Math.floor((dep.getTime() - now.getTime()) / 1000);
      setCountdown(`${Math.floor(diff / 3600)}h ${Math.floor((diff % 3600) / 60)}m`);
    };
    calc();
    const id = setInterval(calc, 60000);
    return () => clearInterval(id);
  }, [flight]);

  if (!flight) return null;
  const price = flightClass === 'Business' ? Math.round(flight.price * 1.5) : flight.price;

  const handleProceed = () => {
    sessionStorage.setItem('selectedFlight', JSON.stringify({ ...flight, price, class: flightClass }));
    router.push('/payment');
  };

  return (
    <div style={{ background: '#0A0E1A', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />

      {/* Page header strip */}
      <div style={{ background: 'linear-gradient(180deg,#080C16,#0A0E1A)', borderBottom: '1px solid #1A2236', paddingTop: 80, paddingBottom: 24 }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', padding: '0 24px' }}>
          <button onClick={() => router.back()}
            style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4A5A72', fontSize: 13, background: 'none', border: 'none', cursor: 'pointer', padding: 0, marginBottom: 20 }}>
            <ArrowLeft size={15} /> Back to results
          </button>
          <StepBar current={0} />
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, maxWidth: 1000, margin: '0 auto', width: '100%', padding: '32px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, alignItems: 'flex-start' }} className="booking-grid">
          <style>{`@media(max-width:900px){.booking-grid{grid-template-columns:1fr!important;}}`}</style>

          {/* Left column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Flight hero card */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              style={{ borderRadius: 24, overflow: 'hidden', background: '#0E1420', border: '1px solid #1E2D45' }}>
              {/* Airline header */}
              <div style={{ padding: '20px 24px', borderBottom: '1px solid #1A2236', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', background: flight.airlineColor + '22', border: `2px solid ${flight.airlineColor}` }}>
                    <Plane size={20} style={{ color: flight.airlineColor }} />
                  </div>
                  <div>
                    <p style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 17 }}>{flight.airline}</p>
                    <p style={{ color: '#4A5A72', fontSize: 13 }}>Departs in {countdown}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <span style={{ padding: '5px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: 'rgba(74,143,164,0.12)', color: '#4A8FA4', border: '1px solid rgba(74,143,164,0.25)' }}>
                    {flight.stops === 0 ? 'Non-stop' : `${flight.stops} stop`}
                  </span>
                </div>
              </div>

              {/* Route display */}
              <div style={{ padding: '32px 24px', display: 'flex', alignItems: 'center', gap: 20 }}>
                <div style={{ textAlign: 'center', flexShrink: 0 }}>
                  <p style={{ color: '#F0F2F8', fontSize: 48, fontWeight: 900, lineHeight: 1 }}>{flight.fromCode}</p>
                  <p style={{ color: '#C9A84C', fontSize: 18, fontWeight: 700, marginTop: 6 }}>{flight.departureTime}</p>
                  <p style={{ color: '#8A9BB8', fontSize: 13, marginTop: 4 }}>{flight.fromCity}</p>
                  <p style={{ color: '#3A4A62', fontSize: 12 }}>{flight.fromAirport}</p>
                </div>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                  <p style={{ color: '#4A5A72', fontSize: 13 }}>{flight.duration}</p>
                  <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg,#1E2D45,#2A3A55)' }} />
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(74,143,164,0.12)', border: '1px solid rgba(74,143,164,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Plane size={14} style={{ color: '#4A8FA4' }} />
                    </div>
                    <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg,#2A3A55,#1E2D45)' }} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#3A4A62', fontSize: 12 }}>
                    <Clock size={11} /> {flight.duration} flight time
                  </div>
                </div>

                <div style={{ textAlign: 'center', flexShrink: 0 }}>
                  <p style={{ color: '#F0F2F8', fontSize: 48, fontWeight: 900, lineHeight: 1 }}>{flight.toCode}</p>
                  <p style={{ color: '#C9A84C', fontSize: 18, fontWeight: 700, marginTop: 6 }}>{flight.arrivalTime}</p>
                  <p style={{ color: '#8A9BB8', fontSize: 13, marginTop: 4 }}>{flight.toCity}</p>
                  <p style={{ color: '#3A4A62', fontSize: 12 }}>{flight.toAirport}</p>
                </div>
              </div>
            </motion.div>

            {/* Class selection */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              style={{ borderRadius: 20, padding: 24, background: '#0E1420', border: '1px solid #1E2D45' }}>
              <h3 style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Select Class</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {(['Economy', 'Business'] as const).map(cls => (
                  <button key={cls} onClick={() => setFlightClass(cls)}
                    style={{
                      padding: '20px 18px', borderRadius: 16, textAlign: 'left', cursor: 'pointer',
                      background: flightClass === cls ? 'rgba(201,168,76,0.08)' : '#111827',
                      border: `2px solid ${flightClass === cls ? '#C9A84C' : '#1E2D45'}`,
                      transition: 'all 0.15s',
                    }}>
                    <p style={{ color: flightClass === cls ? '#C9A84C' : '#8A9BB8', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>{cls}</p>
                    <p style={{ color: flightClass === cls ? '#F0F2F8' : '#F0F2F8', fontSize: 26, fontWeight: 900, marginBottom: 6 }}>
                      ${cls === 'Business' ? Math.round(flight.price * 1.5) : flight.price}
                    </p>
                    <p style={{ color: '#4A5A72', fontSize: 12 }}>
                      {cls === 'Economy' ? 'Standard seat · carry-on included' : 'Priority boarding · extra legroom'}
                    </p>
                  </button>
                ))}
              </div>
            </motion.div>

            {/* What's included */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
              style={{ borderRadius: 20, padding: 24, background: '#0E1420', border: '1px solid #1E2D45' }}>
              <h3 style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 16, marginBottom: 16 }}>What's Included</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                {[
                  { icon: '🧳', label: 'Carry-on bag', ok: true },
                  { icon: '🍽️', label: 'In-flight meal', ok: flightClass === 'Business' },
                  { icon: '🎬', label: 'Entertainment', ok: true },
                  { icon: '🛄', label: 'Checked bag', ok: flightClass === 'Business' },
                  { icon: '🪑', label: 'Seat selection', ok: true },
                  { icon: '⚡', label: 'USB charging', ok: true },
                ].map(({ icon, label, ok }) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 14, background: ok ? 'rgba(201,168,76,0.04)' : '#080C14', border: `1px solid ${ok ? 'rgba(201,168,76,0.15)' : '#1A2236'}`, opacity: ok ? 1 : 0.4 }}>
                    <span style={{ fontSize: 18 }}>{icon}</span>
                    <div style={{ flex: 1 }}>
                      <p style={{ color: ok ? '#F0F2F8' : '#3A4A62', fontSize: 12, fontWeight: 600 }}>{label}</p>
                    </div>
                    {ok && <span style={{ color: '#4CAF50', fontSize: 12, fontWeight: 700 }}>✓</span>}
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right sidebar */}
          <div style={{ position: 'sticky', top: 90 }}>
            <div style={{ borderRadius: 20, background: '#0E1420', border: '1px solid #1E2D45', overflow: 'hidden' }}>
              {/* Gold top accent */}
              <div style={{ height: 3, background: 'linear-gradient(90deg,#C9A84C,#F5D98A,#C9A84C)' }} />
              <div style={{ padding: 24 }}>
                <h3 style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Price Summary</h3>

                {/* Flight mini card */}
                <div style={{ padding: 14, borderRadius: 14, background: '#080C14', border: '1px solid #1A2236', marginBottom: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 8, background: flight.airlineColor + '22', border: `1px solid ${flight.airlineColor}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Plane size={12} style={{ color: flight.airlineColor }} />
                    </div>
                    <p style={{ color: '#F0F2F8', fontWeight: 600, fontSize: 14 }}>{flight.airline}</p>
                  </div>
                  <p style={{ color: '#C9A84C', fontWeight: 700, fontSize: 15 }}>{flight.fromCode} → {flight.toCode}</p>
                  <p style={{ color: '#4A5A72', fontSize: 12, marginTop: 4 }}>{flight.departureTime} – {flight.arrivalTime} · {flight.duration}</p>
                </div>

                {/* Price breakdown */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                    <span style={{ color: '#4A5A72' }}>Base fare ({flightClass})</span>
                    <span style={{ color: '#F0F2F8', fontWeight: 600 }}>${flight.price}</span>
                  </div>
                  {flightClass === 'Business' && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                      <span style={{ color: '#4A5A72' }}>Business upgrade</span>
                      <span style={{ color: '#F0F2F8', fontWeight: 600 }}>+${price - flight.price}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                    <span style={{ color: '#4A5A72' }}>Taxes & fees</span>
                    <span style={{ color: '#4CAF50', fontWeight: 600, fontSize: 12 }}>Included</span>
                  </div>
                  <div style={{ height: 1, background: '#1E2D45' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#F0F2F8', fontWeight: 700 }}>Total</span>
                    <span style={{ color: '#C9A84C', fontSize: 28, fontWeight: 900 }}>${price}</span>
                  </div>
                </div>

                <button onClick={handleProceed}
                  style={{ width: '100%', padding: '16px', borderRadius: 16, fontWeight: 800, fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer', background: 'linear-gradient(135deg,#D4A84C,#C9A84C)', color: '#0A0E1A', border: 'none', boxShadow: '0 4px 20px rgba(201,168,76,0.3)' }}>
                  Continue to Payment <ChevronRight size={18} />
                </button>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 14 }}>
                  <Shield size={13} style={{ color: '#3A4A62' }} />
                  <p style={{ color: '#3A4A62', fontSize: 12 }}>Secure checkout · No hidden fees</p>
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
