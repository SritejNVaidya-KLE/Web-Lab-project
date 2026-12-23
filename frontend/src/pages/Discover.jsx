import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { SlidersHorizontal, RotateCcw } from 'lucide-react';
import { apiFetch } from '../api';
import FlatmateCard from '../components/FlatmateCard';

const EXAMPLE_LOCATIONS = [
  'Vidyanagar, Hubballi',
  'Keshwapur, Hubballi',
  'Shirur Park, Hubballi',
  'Gokul Road, Hubballi',
  'Navanagar, Hubballi',
  'Koramangala, Bengaluru',
  'Indiranagar, Bengaluru',
  'HSR Layout, Bengaluru',
  'Kothrud, Pune',
  'Madhapur, Hyderabad',
];

const INITIAL_FILTERS = {
  search: '', location: '', minAge: '', maxAge: '', maxBudget: '',
  stayType: '', foodHabit: '', smoking: '', drinking: '', sleepSchedule: '', cleanliness: '',
};

export default function Discover() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [flatmates, setFlatmates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasProfile, setHasProfile] = useState(true);
  const [error, setError] = useState('');
  const [busyAction, setBusyAction] = useState(false);

  const loadFlatmates = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      Object.entries(activeFilters).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) params.set(k, v);
      });
      const data = await apiFetch(`/flatmates?${params.toString()}`);
      setFlatmates(data.flatmates || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    apiFetch('/profile/me').then((d) => setHasProfile(Boolean(d.profile && d.preference))).catch(() => {});
    loadFlatmates(INITIAL_FILTERS);
  }, [loadFlatmates]);

  function handleFilterChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function applyFilters(e) {
    e.preventDefault();
    loadFlatmates(filters);
  }

  function resetFilters() {
    setFilters(INITIAL_FILTERS);
    loadFlatmates(INITIAL_FILTERS);
  }

  async function handleToggleFavourite(flatmate) {
    setBusyAction(true);
    try {
      if (flatmate.isFavourite) {
        await apiFetch(`/favourites/${flatmate.profileId}`, { method: 'DELETE' });
      } else {
        await apiFetch(`/favourites/${flatmate.profileId}`, { method: 'POST' });
      }
      setFlatmates((prev) =>
        prev.map((item) => (item.profileId === flatmate.profileId ? { ...item, isFavourite: !item.isFavourite } : item))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(false);
    }
  }

  async function handleConnect(flatmate) {
    setBusyAction(true);
    try {
      const data = await apiFetch('/connections', {
        method: 'POST',
        body: JSON.stringify({ receiverId: flatmate.user.id }),
      });
      setFlatmates((prev) =>
        prev.map((item) =>
          item.profileId === flatmate.profileId
            ? { ...item, connection: { id: data.connection._id, status: data.connection.status, direction: 'sent' } }
            : item
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(false);
    }
  }

  return (
    <div className="container page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Discover Compatible Flatmates</h1>
          <p className="page-subtitle">Profiles are ranked by compatibility score based on your preferences.</p>
        </div>
      </div>

      {!hasProfile && (
        <div className="alert alert-info">
          Complete your <Link to="/profile" style={{ textDecoration: 'underline', fontWeight: 700 }}>Profile & Preferences</Link> to unlock personalized compatibility percentages.
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      <div className="discover-layout">
        <aside className="card filter-panel">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '1rem', color: 'var(--navy)' }}>
              <SlidersHorizontal size={17} color="#b34b4b" /> Filters
            </h3>
            <button type="button" className="btn btn-outline btn-sm" onClick={resetFilters}>
              <RotateCcw size={13} /> Reset
            </button>
          </div>

          <form onSubmit={applyFilters}>
            <div className="field"><label>Keyword</label><input className="input" placeholder="Name, occupation, bio..." value={filters.search} onChange={(e) => handleFilterChange('search', e.target.value)} /></div>
            <div className="field"><label>Location</label><input className="input" list="discover-locations" placeholder="e.g. Vidyanagar, Hubballi" value={filters.location} onChange={(e) => handleFilterChange('location', e.target.value)} /><datalist id="discover-locations">{EXAMPLE_LOCATIONS.map((loc) => <option key={loc} value={loc} />)}</datalist></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <div className="field"><label>Min Age</label><input className="input" type="number" min={16} max={100} value={filters.minAge} onChange={(e) => handleFilterChange('minAge', e.target.value)} /></div>
              <div className="field"><label>Max Age</label><input className="input" type="number" min={16} max={100} value={filters.maxAge} onChange={(e) => handleFilterChange('maxAge', e.target.value)} /></div>
            </div>
            <div className="field"><label>Max Monthly Budget (₹)</label><input className="input" type="number" min={0} placeholder="e.g. 12000" value={filters.maxBudget} onChange={(e) => handleFilterChange('maxBudget', e.target.value)} /></div>
            <div className="field"><label>Stay Type</label><select className="select" value={filters.stayType} onChange={(e) => handleFilterChange('stayType', e.target.value)}><option value="">Any</option><option value="flat">Shared Flat</option><option value="room">Room</option><option value="pg">PG</option></select></div>
            <div className="field"><label>Food Habit</label><select className="select" value={filters.foodHabit} onChange={(e) => handleFilterChange('foodHabit', e.target.value)}><option value="">Any</option><option value="veg">Veg</option><option value="non-veg">Non-Veg</option><option value="both">Both</option></select></div>
            <div className="field"><label>Smoking</label><select className="select" value={filters.smoking} onChange={(e) => handleFilterChange('smoking', e.target.value)}><option value="">Any</option><option value="no">No</option><option value="yes">Yes</option><option value="prefer_not">Flexible</option></select></div>
            <div className="field"><label>Sleep Schedule</label><select className="select" value={filters.sleepSchedule} onChange={(e) => handleFilterChange('sleepSchedule', e.target.value)}><option value="">Any</option><option value="early">Early Bird</option><option value="flexible">Flexible</option><option value="late">Night Owl</option></select></div>
            <div className="field"><label>Cleanliness</label><select className="select" value={filters.cleanliness} onChange={(e) => handleFilterChange('cleanliness', e.target.value)}><option value="">Any</option><option value="low">Relaxed</option><option value="medium">Moderate</option><option value="high">Very Neat</option></select></div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Apply Filters</button>
          </form>
        </aside>

        <section>
          {loading ? (
            <div className="card"><p style={{ color: 'var(--muted)' }}>Searching for compatible flatmates...</p></div>
          ) : flatmates.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
              <h3 style={{ color: 'var(--navy)', marginBottom: '0.4rem' }}>No matching flatmates found</h3>
              <p style={{ color: 'var(--muted)', fontSize: '0.92rem', marginBottom: '1rem' }}>Try widening your age range, budget, or lifestyle filters.</p>
              <button type="button" className="btn btn-outline" onClick={resetFilters}>Clear All Filters</button>
            </div>
          ) : (
            <div className="cards-grid">
              {flatmates.map((f) => (
                <FlatmateCard key={f.profileId} flatmate={f} onToggleFavourite={handleToggleFavourite} onConnect={handleConnect} busyAction={busyAction} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
