'use client';

import Link from 'next/link';
import { Plane, Shield, Clock, Headphones, TrendingDown, Mail, ArrowUpRight } from 'lucide-react';

const LINKS = {
  Explore: [
    { label: 'Find Flights',      href: '/flights'        },
    { label: 'Top Destinations',  href: '/#destinations'  },
    { label: 'Flash Deals',       href: '/#deals'         },
    { label: 'My Bookings',       href: '/my-bookings'    },
    { label: 'Airline Partners',  href: '/flights'        },
  ],
  Company: [
    { label: 'About SkyZar', href: '#' },
    { label: 'Careers',      href: '#' },
    { label: 'Press',        href: '#' },
    { label: 'Blog',         href: '#' },
    { label: 'Contact Us',   href: '#' },
  ],
  Support: [
    { label: 'Help Center',         href: '#' },
    { label: 'FAQs',                href: '#' },
    { label: 'Refund Policy',       href: '#' },
    { label: 'Baggage Help',        href: '#' },
    { label: 'Special Assistance',  href: '#' },
  ],
};

const TRUST = [
  { icon: Shield,      label: 'SSL Secured',       sub: 'Bank-level encryption'      },
  { icon: TrendingDown,label: 'Best Price',         sub: 'Guaranteed lowest fares'    },
  { icon: Clock,       label: 'Instant E-Ticket',  sub: 'Delivered in seconds'       },
  { icon: Headphones,  label: '24/7 Support',      sub: 'Live agents, any timezone'  },
];

const SOCIALS = [
  { label: 'X',   title: 'X / Twitter'  },
  { label: 'IG',  title: 'Instagram'    },
  { label: 'LI',  title: 'LinkedIn'     },
  { label: 'YT',  title: 'YouTube'      },
];

const PAYMENT = ['VISA', 'MC', 'AMEX', 'PYPL', 'APAY'];

function FooterLink({ href, label }: { href: string; label: string }) {
  return (
    <li>
      <Link
        href={href}
        style={{ color: '#6A7D99', fontSize: 14, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4, transition: 'color 0.15s' }}
        onMouseEnter={e => (e.currentTarget.style.color = '#C9A84C')}
        onMouseLeave={e => (e.currentTarget.style.color = '#6A7D99')}
      >
        {label}
      </Link>
    </li>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer style={{ background: '#060914', borderTop: '1px solid #111827', position: 'relative' }}>

      {/* Gold glow top line */}
      <div style={{ height: 1, background: 'linear-gradient(90deg,transparent,rgba(201,168,76,0.5) 30%,rgba(245,217,138,0.7) 50%,rgba(201,168,76,0.5) 70%,transparent)' }} />

      {/* Trust strip */}
      <div style={{ borderBottom: '1px solid #111827', background: 'rgba(201,168,76,0.025)' }}>
        <div style={{ maxWidth: 1152, margin: '0 auto', padding: '24px 24px', display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
          {TRUST.map(({ icon: Icon, label, sub }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 24px', borderRadius: 16, background: '#0A0E1A', border: '1px solid #1A2236', flex: '1 1 200px', maxWidth: 260, minWidth: 180 }}>
              <div style={{ width: 38, height: 38, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.18)', flexShrink: 0 }}>
                <Icon size={16} style={{ color: '#C9A84C' }} />
              </div>
              <div>
                <p style={{ color: '#F0F2F8', fontSize: 13, fontWeight: 700, lineHeight: 1 }}>{label}</p>
                <p style={{ color: '#4A5A72', fontSize: 11, marginTop: 3 }}>{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div style={{ maxWidth: 1152, margin: '0 auto', padding: '64px 24px 48px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 40 }}>

          {/* Brand column */}
          <div style={{ gridColumn: 'span 1', minWidth: 200 }}>
            {/* Logo */}
            <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 12, textDecoration: 'none', marginBottom: 20 }}>
              <div style={{ width: 42, height: 42, borderRadius: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,rgba(201,168,76,0.2),rgba(201,168,76,0.06))', border: '1.5px solid rgba(201,168,76,0.45)', boxShadow: '0 0 16px rgba(201,168,76,0.15)' }}>
                <Plane size={18} style={{ color: '#C9A84C' }} />
              </div>
              <div>
                <p style={{ fontSize: 20, fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1.1, margin: 0 }}>
                  <span style={{ color: '#F0F2F8' }}>Sky</span>
                  <span style={{ color: '#C9A84C' }}>Zar</span>
                </p>
                <p style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#3A4A62', marginTop: 2, lineHeight: 1 }}>Flight Booking</p>
              </div>
            </Link>

            <p style={{ color: '#6A7D99', fontSize: 14, lineHeight: 1.75, marginBottom: 24, maxWidth: 240 }}>
              Compare hundreds of airlines instantly — transparent prices, no hidden fees, ever.
            </p>

            {/* CTA button */}
            <Link href="/flights"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 20px', borderRadius: 12, fontSize: 13, fontWeight: 700, textDecoration: 'none', background: 'linear-gradient(135deg,#D4A84C,#C9A84C)', color: '#0A0E1A', boxShadow: '0 4px 16px rgba(201,168,76,0.25)', marginBottom: 28 }}
              onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 6px 24px rgba(201,168,76,0.4)')}
              onMouseLeave={e => (e.currentTarget.style.boxShadow = '0 4px 16px rgba(201,168,76,0.25)')}
            >
              <Plane size={13} /> Find a Flight <ArrowUpRight size={13} />
            </Link>

            {/* Social icons */}
            <div style={{ display: 'flex', gap: 8 }}>
              {SOCIALS.map(({ label, title }) => (
                <a key={label} href="#" title={title}
                  style={{ width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, textDecoration: 'none', background: '#0E1420', border: '1px solid #1E2D45', color: '#6A7D99', transition: 'all 0.15s', flexShrink: 0 }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(201,168,76,0.1)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(201,168,76,0.3)'; (e.currentTarget as HTMLElement).style.color = '#C9A84C'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#0E1420'; (e.currentTarget as HTMLElement).style.borderColor = '#1E2D45'; (e.currentTarget as HTMLElement).style.color = '#6A7D99'; }}
                >
                  {label}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(LINKS).map(([title, links]) => (
            <div key={title}>
              <p style={{ color: '#F0F2F8', fontSize: 13, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 20 }}>
                {title}
              </p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 13 }}>
                {links.map(l => <FooterLink key={l.label} href={l.href} label={l.label} />)}
              </ul>
            </div>
          ))}

          {/* Newsletter column */}
          <div style={{ minWidth: 200 }}>
            <p style={{ color: '#F0F2F8', fontSize: 13, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 20 }}>
              Stay Updated
            </p>
            <p style={{ color: '#6A7D99', fontSize: 13, lineHeight: 1.65, marginBottom: 16 }}>
              Flash deals straight to your inbox before anyone else.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 14px', borderRadius: 12, background: '#0A0E1A', border: '1px solid #1E2D45' }}>
                <Mail size={14} style={{ color: '#3A4A62', flexShrink: 0 }} />
                <input
                  type="email"
                  placeholder="your@email.com"
                  style={{ background: 'transparent', border: 'none', outline: 'none', color: '#F0F2F8', fontSize: 13, width: '100%' }}
                />
              </div>
              <button
                style={{ width: '100%', padding: '11px 0', borderRadius: 12, fontSize: 13, fontWeight: 700, background: 'linear-gradient(135deg,#D4A84C,#C9A84C)', color: '#0A0E1A', border: 'none', cursor: 'pointer' }}
                onMouseEnter={e => (e.currentTarget.style.opacity = '0.9')}
                onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
              >
                Subscribe
              </button>
              <p style={{ color: '#2A3A55', fontSize: 11 }}>No spam. Unsubscribe anytime.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div style={{ borderTop: '1px solid #111827' }}>
        <div style={{ maxWidth: 1152, margin: '0 auto', padding: '20px 24px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>

          {/* Copyright */}
          <p style={{ color: '#3A4A62', fontSize: 12 }}>
            © {year} <span style={{ color: '#4A5A72', fontWeight: 600 }}>SkyZar</span>. All rights reserved.
          </p>

          {/* Legal links */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
            {['Privacy Policy', 'Terms of Use', 'Cookie Policy'].map(label => (
              <a key={label} href="#"
                style={{ color: '#3A4A62', fontSize: 12, textDecoration: 'none', transition: 'color 0.15s' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#C9A84C')}
                onMouseLeave={e => (e.currentTarget.style.color = '#3A4A62')}
              >
                {label}
              </a>
            ))}
          </div>

          {/* Payment methods */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {PAYMENT.map(p => (
              <div key={p} style={{ padding: '4px 9px', borderRadius: 7, background: '#0E1420', border: '1px solid #1A2236', fontSize: 10, fontWeight: 800, color: '#4A5A72', letterSpacing: '0.04em' }}>
                {p}
              </div>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
