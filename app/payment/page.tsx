'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CreditCard, Wallet, Lock, Shield, Plane } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useApp } from '@/context/AppContext';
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

export default function PaymentPage() {
  const router = useRouter();
  const { userProfile, setUserProfile } = useApp();
  const [flight, setFlight] = useState<Flight | null>(null);
  const [method, setMethod] = useState<'card' | 'wallet'>('card');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const stored = sessionStorage.getItem('selectedFlight');
    if (stored) setFlight(JSON.parse(stored));
    else router.replace('/flights');
  }, [router]);

  if (!flight) return null;

  const walletOk = userProfile.walletBalance >= flight.price;

  const handlePay = () => {
    setError('');
    if (method === 'card') {
      if (!cardName.trim()) { setError('Please enter the cardholder name.'); return; }
      if (cardNumber.replace(/\s/g, '').length < 16) { setError('Please enter a valid 16-digit card number.'); return; }
      if (expiry.length < 5) { setError('Please enter a valid expiry date (MM/YY).'); return; }
      if (cvv.length < 3) { setError('Please enter a valid CVV.'); return; }
    }
    if (method === 'wallet' && !walletOk) { setError(`Insufficient balance. You need $${flight.price} but have $${userProfile.walletBalance.toFixed(2)}.`); return; }
    setLoading(true);
    setTimeout(() => {
      if (method === 'wallet') {
        const pts = Math.floor(flight.price / 5);
        setUserProfile({
          ...userProfile,
          walletBalance: userProfile.walletBalance - flight.price,
          points: (userProfile.points ?? 0) + pts,
        });
      }
      sessionStorage.setItem('paymentMethod', method);
      router.push('/passenger-info');
    }, 1400);
  };

  const fmtCard = (v: string) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
  const fmtExpiry = (v: string) => { const d = v.replace(/\D/g, '').slice(0, 4); return d.length >= 3 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; };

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
          <StepBar current={1} />
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, maxWidth: 1000, margin: '0 auto', width: '100%', padding: '32px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, alignItems: 'flex-start' }} className="booking-grid">
          <style>{`@media(max-width:900px){.booking-grid{grid-template-columns:1fr!important;}}`}</style>

          {/* Left column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Payment method */}
            <div style={{ borderRadius: 20, padding: 24, background: '#0E1420', border: '1px solid #1E2D45' }}>
              <h2 style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 18, marginBottom: 20 }}>Payment Method</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
                {([
                  { key: 'card' as const, label: 'Credit / Debit Card', sub: 'Visa, Mastercard, Amex', icon: CreditCard },
                  { key: 'wallet' as const, label: 'SkyZar Wallet', sub: `Balance: $${userProfile.walletBalance.toFixed(2)}`, icon: Wallet },
                ]).map(({ key, label, sub, icon: Icon }) => (
                  <button key={key} onClick={() => setMethod(key)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 14, padding: '16px 18px', borderRadius: 16, cursor: 'pointer',
                      background: method === key ? 'rgba(201,168,76,0.07)' : '#111827',
                      border: `2px solid ${method === key ? '#C9A84C' : '#1E2D45'}`,
                      transition: 'all 0.15s', textAlign: 'left',
                    }}>
                    <div style={{ width: 44, height: 44, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', background: method === key ? 'rgba(201,168,76,0.12)' : '#1A2236', flexShrink: 0 }}>
                      <Icon size={20} style={{ color: method === key ? '#C9A84C' : '#4A5A72' }} />
                    </div>
                    <div>
                      <p style={{ color: method === key ? '#C9A84C' : '#F0F2F8', fontWeight: 600, fontSize: 14 }}>{label}</p>
                      <p style={{ color: key === 'wallet' && !walletOk ? '#E8112D' : '#4A5A72', fontSize: 12, marginTop: 2 }}>{sub}</p>
                    </div>
                  </button>
                ))}
              </div>

              {method === 'card' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div>
                    <label style={{ display: 'block', color: '#8A9BB8', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Cardholder Name</label>
                    <input value={cardName} onChange={e => setCardName(e.target.value)} placeholder="John Doe" style={inputStyle} />
                  </div>
                  <div>
                    <label style={{ display: 'block', color: '#8A9BB8', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Card Number</label>
                    <input value={cardNumber} onChange={e => setCardNumber(fmtCard(e.target.value))} placeholder="1234 5678 9012 3456"
                      style={{ ...inputStyle, fontFamily: 'monospace', letterSpacing: '0.1em' }} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div>
                      <label style={{ display: 'block', color: '#8A9BB8', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Expiry Date</label>
                      <input value={expiry} onChange={e => setExpiry(fmtExpiry(e.target.value))} placeholder="MM/YY" style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ display: 'block', color: '#8A9BB8', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>CVV</label>
                      <input value={cvv} onChange={e => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="•••" type="password" style={inputStyle} />
                    </div>
                  </div>
                </div>
              )}

              {method === 'wallet' && (
                <div style={{ borderRadius: 16, padding: 18, background: '#080C14', border: '1px solid #1E2D45' }}>
                  {[
                    { label: 'Wallet Balance', value: `$${userProfile.walletBalance.toFixed(2)}`, color: '#F0F2F8' },
                    { label: 'Flight Cost', value: `-$${flight.price}`, color: '#E8112D' },
                  ].map(row => (
                    <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                      <span style={{ color: '#4A5A72', fontSize: 14 }}>{row.label}</span>
                      <span style={{ color: row.color, fontWeight: 700, fontSize: 14 }}>{row.value}</span>
                    </div>
                  ))}
                  <div style={{ height: 1, background: '#1E2D45', marginBottom: 12 }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#F0F2F8', fontWeight: 600, fontSize: 14 }}>Remaining</span>
                    <span style={{ color: walletOk ? '#4CAF50' : '#E8112D', fontWeight: 800, fontSize: 15 }}>
                      ${(userProfile.walletBalance - flight.price).toFixed(2)}
                    </span>
                  </div>
                </div>
              )}

              {error && (
                <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 12, background: 'rgba(232,17,45,0.08)', border: '1px solid rgba(232,17,45,0.25)', color: '#E8112D', fontSize: 13 }}>
                  {error}
                </div>
              )}
            </div>

            {/* Security notice */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', borderRadius: 14, background: 'rgba(74,143,164,0.06)', border: '1px solid rgba(74,143,164,0.15)' }}>
              <Shield size={18} style={{ color: '#4A8FA4', flexShrink: 0 }} />
              <p style={{ color: '#4A5A72', fontSize: 13 }}>Your payment is protected with 256-bit SSL encryption. We never store full card details.</p>
            </div>
          </div>

          {/* Right sidebar */}
          <div style={{ position: 'sticky', top: 90 }}>
            <div style={{ borderRadius: 20, background: '#0E1420', border: '1px solid #1E2D45', overflow: 'hidden' }}>
              <div style={{ height: 3, background: 'linear-gradient(90deg,#C9A84C,#F5D98A,#C9A84C)' }} />
              <div style={{ padding: 24 }}>
                <h3 style={{ color: '#F0F2F8', fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Booking Summary</h3>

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
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                    <span style={{ color: '#4A5A72' }}>Base fare</span>
                    <span style={{ color: '#F0F2F8', fontWeight: 600 }}>${flight.price}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                    <span style={{ color: '#4A5A72' }}>Taxes & fees</span>
                    <span style={{ color: '#4CAF50', fontSize: 12, fontWeight: 600 }}>Included</span>
                  </div>
                  <div style={{ height: 1, background: '#1E2D45' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#F0F2F8', fontWeight: 700 }}>Total</span>
                    <span style={{ color: '#C9A84C', fontSize: 28, fontWeight: 900 }}>${flight.price}</span>
                  </div>
                </div>

                <button onClick={handlePay} disabled={loading}
                  style={{ width: '100%', padding: '16px', borderRadius: 16, fontWeight: 800, fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: loading ? 'not-allowed' : 'pointer', background: loading ? '#1E2D45' : 'linear-gradient(135deg,#D4A84C,#C9A84C)', color: loading ? '#4A5A72' : '#0A0E1A', border: 'none', boxShadow: loading ? 'none' : '0 4px 20px rgba(201,168,76,0.3)', transition: 'all 0.15s' }}>
                  <Lock size={15} />
                  {loading ? 'Processing...' : `Pay $${flight.price}`}
                </button>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 14 }}>
                  <Shield size={13} style={{ color: '#3A4A62' }} />
                  <p style={{ color: '#3A4A62', fontSize: 12 }}>SSL encrypted · Safe payment</p>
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
