import { Link } from 'react-router-dom';
import { SlidersHorizontal, Sparkles, ShieldCheck, MessageSquareHeart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="container">
      <section className="hero">
        <div>
          <span className="hero-badge">
            <Sparkles size={14} /> Smart Flatmate Finder & Matching Platform
          </span>
          <h1 className="hero-title">
            Find Your Space. <br />
            <span style={{ color: 'var(--crimson)' }}>Find Your People.</span>
          </h1>
          <p className="hero-desc">
            Stop scrolling scattered WhatsApp groups and generic rental listings. RoomieMatch pairs
            students and working professionals using structured lifestyle profiles, advanced filters,
            and transparent compatibility scores.
          </p>
          <div className="hero-actions">
            <Link to={user ? '/discover' : '/auth?mode=register'} className="btn btn-primary">
              {user ? 'Go to Discover' : 'Create Free Profile'}
            </Link>
            <Link to={user ? '/profile' : '/auth?mode=login'} className="btn btn-outline">
              {user ? 'Edit Preferences' : 'Sign In'}
            </Link>
          </div>
        </div>

        <div className="card" style={{ padding: '1.75rem' }}>
          <h3 style={{ fontWeight: 800, color: 'var(--navy)', marginBottom: '1rem' }}>
            How RoomieMatch Works
          </h3>
          <div style={{ display: 'grid', gap: '0.85rem' }}>
            {[
              ['01', 'Register & Set Profile', 'Share your age, occupation, stay type, and city.'],
              ['02', 'Set Lifestyle Preferences', 'Budget, food habits, sleep schedule, smoking & cleanliness.'],
              ['03', 'Filter & Rank Matches', 'View ranked flatmates with compatibility % breakdowns.'],
              ['04', 'Connect & Chat', 'Save favourites, send requests, and chat once accepted.'],
            ].map(([step, title, desc]) => (
              <div
                key={step}
                style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start', padding: '0.65rem', borderRadius: '10px', background: 'var(--bg)' }}
              >
                <span style={{ fontWeight: 800, color: 'var(--crimson)', fontSize: '0.9rem', minWidth: '24px' }}>{step}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--navy)' }}>{title}</div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="feature-grid" style={{ paddingBottom: '3.5rem' }}>
        <div className="card">
          <SlidersHorizontal size={22} color="#b34b4b" />
          <h4 style={{ margin: '0.65rem 0 0.35rem', color: 'var(--navy)' }}>Advanced Filters</h4>
          <p style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
            Filter by age range, monthly budget, preferred location, food habits, and lifestyle.
          </p>
        </div>
        <div className="card">
          <Sparkles size={22} color="#b34b4b" />
          <h4 style={{ margin: '0.65rem 0 0.35rem', color: 'var(--navy)' }}>Compatibility Score</h4>
          <p style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
            Every profile is ranked with a clear compatibility percentage and matching factor breakdown.
          </p>
        </div>
        <div className="card">
          <MessageSquareHeart size={22} color="#b34b4b" />
          <h4 style={{ margin: '0.65rem 0 0.35rem', color: 'var(--navy)' }}>Requests & Chat</h4>
          <p style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
            Save top profiles, send connection requests, and message accepted flatmates directly.
          </p>
        </div>
        <div className="card">
          <ShieldCheck size={22} color="#b34b4b" />
          <h4 style={{ margin: '0.65rem 0 0.35rem', color: 'var(--navy)' }}>Built for Students & Pros</h4>
          <p style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
            Tailored for college students, relocating professionals, and residents with spare rooms.
          </p>
        </div>
      </section>
    </div>
  );
}
