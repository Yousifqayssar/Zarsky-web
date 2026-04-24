'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Star, User, Plane, Shield } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useApp } from '@/context/AppContext';
import { Flight, BookedFlight } from '@/lib/types';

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

export default function PassengerInfoPage() {
  const router = useRouter();
  const { userProfile, setUserProfile, addBookedFlight } = useApp();
  const [flight, setFlight] = useState<Flight | null>(null);
  const [fullName, setFullName] = useState(userProfile.name ?? '');
  const [passport, setPassport] = useState(userProfile.passportNumber ?? '');
  const [error, setError] = useState('');

  useEffect(() => {
    const stored = sessionStorage.getItem('selectedFlight');
    if (stored) setFlight(JSON.parse(stored));
    else router.replace('/flights');
  }, [router]);

  if (!flight) return null;

  const handleConfirm = () => {
    if (!fullName.trim() || !passport.trim()) { setError('Please fill in all fields.'); return; }
    const bookingId = `SKY-${Math.floor(10000 + Math.random() * 90000)}`;
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    const booked: BookedFlight = { bookingId, flight, passengerName: fullName, bookingDate: dateStr };
    addBookedFlight(booked);
    setUserProfile({ ...userProfile, name: fullName, passportNumber: passport, points: (userProfile.points ?? 0) + 100, lastAirline: flight.airline });
    sessionStorage.setItem('lastBookingId', bookingId);
    router.push('/booking-success');
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '14px 16px', borderRadius: 14, outline: 'none', fontSize: 14,
    background: '#080C14', border: '1px solid #1E2D45', color: '#F0F2F8',
    boxSizing: 'border-box', transition: 'border-color 0.15s',
  };

  return (
    <div style={{ background: '#0A0E1A', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />

      {/* Page header strip */}
      <div style={{ background: 'linear-gradient(180deg,#080C16,#0A0E1A)', borderBottom: '1px solid #1A2236', paddingTop: 80, paddingBottom: 24 }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', padding: '0 24px' }}>
          <button onClick={() => router.back()}
            style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4A5A72', fontSize: 13, background: 'none', border: 'none', cursor: 'pointer', padding: 0, marginBottom: 20 }}>
            <ArrowLeft size={15} /> Back
          </button>
          <StepBar current={2} />
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, maxWidth: 1000, margin: '0 auto', width: '100%', padding: '32px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, alignItems: 'flex-start' }} className="booking-grid">
          <style>{`@media(max-width:900px){.booking-grid{grid-template-columns:1fr!important;}}`}</style>

          {/* Left column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Points banner */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px', borderRadius: 16, background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.2)' }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(201,168,76,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Star size={20} style={{ color: '#C9A84C' }} />
              </div>
              <div>
                <p style={{ color: '#C9A84C', fontWeight: 700, fontSize: 14 }}>Earn +100 SkyZar Points!</p>
                <p style={{ color: '#4A5A72', fontSize: 13, marginTop: 2 }}>Points are credited instantly after booking is confirmed.</p>
              </div>
            </div>

            {/* Passenger form */}
            <div style={{ borderRadius: 20, padding: 24, background: '#0E1420', border: '1px solid #1E2D45' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <User size={20} style={{ color: '#C9A84C' }} />
                </div>
                <div>
                  <h2 style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 18 }}>Passenger Details</h2>
                  <p style={{ color: '#4A5A72', fontSize: 13 }}>Name must match your travel document exactly.</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }} className="form-grid">
                <style>{`@media(max-width:640px){.form-grid{grid-template-columns:1fr!important;}}`}</style>
                <div>
                  <label style={{ display: 'block', color: '#8A9BB8', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Full Name (as on passport)</label>
                  <input
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="e.g. John Michael Doe"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', color: '#8A9BB8', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Passport Number</label>
                  <input
                    value={passport}
                    onChange={e => setPassport(e.target.value.toUpperCase())}
                    placeholder="e.g. AB1234567"
                    style={{ ...inputStyle, fontFamily: 'monospace', letterSpacing: '0.08em' }}
                  />
                </div>
              </div>

              {error && (
                <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 12, background: 'rgba(232,17,45,0.08)', border: '1px solid rgba(232,17,45,0.25)', color: '#E8112D', fontSize: 13 }}>
                  {error}
                </div>
              )}
            </div>

            {/* Privacy note */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', borderRadius: 14, background: 'rgba(74,143,164,0.06)', border: '1px solid rgba(74,143,164,0.15)' }}>
              <Shield size={18} style={{ color: '#4A8FA4', flexShrink: 0 }} />
              <p style={{ color: '#4A5A72', fontSize: 13 }}>Your personal data is used only for ticketing purposes and is never shared with third parties.</p>
            </div>
          </div>

          {/* Right sidebar */}
          <div style={{ position: 'sticky', top: 90 }}>
            <div style={{ borderRadius: 20, background: '#0E1420', border: '1px solid #1E2D45', overflow: 'hidden' }}>
              <div style={{ height: 3, background: 'linear-gradient(90deg,#C9A84C,#F5D98A,#C9A84C)' }} />
              <div style={{ padding: 24 }}>
                <h3 style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Your Flight</h3>

                {/* Flight card */}
                <div style={{ padding: 14, borderRadius: 14, background: '#080C14', border: '1px solid #1A2236', marginBottom: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 8, background: flight.airlineColor + '22', border: `1px solid ${flight.airlineColor}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Plane size={12} style={{ color: flight.airlineColor }} />
                    </div>
                    <p style={{ color: '#F0F2F8', fontWeight: 600, fontSize: 14 }}>{flight.airline}</p>
                  </div>
                  <p style={{ color: '#C9A84C', fontWeight: 700, fontSize: 15 }}>{flight.fromCode} → {flight.toCode}</p>
                  <p style={{ color: '#4A5A72', fontSize: 12, marginTop: 4 }}>{flight.departureTime} – {flight.arrivalTime}</p>
                  <p style={{ color: '#4A5A72', fontSize: 12 }}>{flight.fromCity} → {flight.toCity}</p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <span style={{ color: '#4A5A72', fontSize: 14 }}>Total Paid</span>
                  <span style={{ color: '#C9A84C', fontSize: 28, fontWeight: 900 }}>${flight.price}</span>
                </div>

                <button onClick={handleConfirm}
                  style={{ width: '100%', padding: '16px', borderRadius: 16, fontWeight: 800, fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer', background: 'linear-gradient(135deg,#D4A84C,#C9A84C)', color: '#0A0E1A', border: 'none', boxShadow: '0 4px 20px rgba(201,168,76,0.3)' }}>
                  Confirm Booking ✨
                </button>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 14 }}>
                  <Shield size={13} style={{ color: '#3A4A62' }} />
                  <p style={{ color: '#3A4A62', fontSize: 12 }}>Secure · Instant e-ticket</p>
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
