import { useEffect, useState } from 'react';
import { Trash2, MapPin } from 'lucide-react';
import { apiFetch } from '../api';

export default function Saved() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/favourites')
      .then((data) => setItems(data.favourites || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function removeFavourite(profileId) {
    try {
      await apiFetch(`/favourites/${profileId}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((item) => item.profileId !== profileId));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Saved Profiles</h1>
          <p className="page-subtitle">Your shortlisted flatmate profiles for quick comparison.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p style={{ color: 'var(--muted)' }}>Loading saved profiles...</p>
      ) : items.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <h3 style={{ color: 'var(--navy)', marginBottom: '0.35rem' }}>No saved profiles yet</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>
            Click <strong>Save</strong> on any profile in Discover to shortlist them here.
          </p>
        </div>
      ) : (
        <div className="cards-grid">
          {items.map((item) => (
            <article key={item.favouriteId} className="card flatmate-card">
              <div className="card-top">
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--navy)' }}>{item.user.name}, {item.age}</h3>
                  <p style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>{item.occupation} · {item.gender}</p>
                </div>
                <button type="button" className="btn btn-danger-outline btn-sm" onClick={() => removeFavourite(item.profileId)}>
                  <Trash2 size={14} /> Remove
                </button>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.86rem', color: 'var(--muted)' }}>
                <MapPin size={15} color="#b34b4b" /> <span>{item.location}</span> <span>·</span>
                <span style={{ textTransform: 'uppercase', fontWeight: 600 }}>{item.stay_type}</span>
              </div>
              {item.bio && <p style={{ fontSize: '0.88rem' }}>{item.bio}</p>}
              {item.preferences && (
                <div className="tags">
                  <span className="tag">₹{item.preferences.budget_min?.toLocaleString()}–₹{item.preferences.budget_max?.toLocaleString()}</span>
                  <span className="tag">Food: {item.preferences.food_habit}</span>
                  <span className="tag">Sleep: {item.preferences.sleep_schedule}</span>
                  <span className="tag">Clean: {item.preferences.cleanliness}</span>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
