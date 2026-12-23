import { useEffect, useState } from 'react';
import { MapPin, Plus, Trash2, UserPlus, Phone } from 'lucide-react';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';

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

export default function Rooms() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(user?.role === 'owner');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [filters, setFilters] = useState({ location: '', maxRent: '', stayType: '' });
  const [form, setForm] = useState({
    title: '',
    location: '',
    rent: '',
    stay_type: user?.role === 'owner' ? 'pg' : 'flat',
    gender_preference: 'any',
    contact_info: '',
    description: '',
    amenities: '',
  });

  async function loadRooms(activeFilters = filters) {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (activeFilters.location) params.set('location', activeFilters.location);
      if (activeFilters.maxRent) params.set('maxRent', activeFilters.maxRent);
      if (activeFilters.stayType) params.set('stayType', activeFilters.stayType);
      const data = await apiFetch(`/rooms?${params.toString()}`);
      setRooms(data.rooms || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRooms();
  }, []);

  async function createRoom(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      const data = await apiFetch('/rooms', { method: 'POST', body: JSON.stringify(form) });
      setRooms((prev) => [data.room, ...prev]);
      setForm({
        title: '',
        location: '',
        rent: '',
        stay_type: user?.role === 'owner' ? 'pg' : 'flat',
        gender_preference: 'any',
        contact_info: '',
        description: '',
        amenities: '',
      });
      setShowForm(false);
      setNotice('Listing published successfully!');
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteRoom(id) {
    try {
      await apiFetch(`/rooms/${id}`, { method: 'DELETE' });
      setRooms((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function connectOwner(ownerId) {
    setError('');
    setNotice('');
    try {
      await apiFetch('/connections', {
        method: 'POST',
        body: JSON.stringify({ receiverId: ownerId }),
      });
      setNotice('Connection request sent to owner! Once accepted, you can chat in Connections.');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Rooms, PGs & Buildings</h1>
          <p className="page-subtitle">
            Browse or list available rooms, shared flats, PGs, and building accommodations.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setShowForm((s) => !s)}>
          <Plus size={16} /> {showForm ? 'Close Form' : 'List a Property / Room'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      {showForm && (
        <form className="card" onSubmit={createRoom} style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', color: 'var(--navy)' }}>Post Room, PG, or Building Listing</h3>
          <div className="form-grid">
            <div className="field">
              <label>Listing Title</label>
              <input
                className="input"
                placeholder="e.g. Sai Krupa PG / 2BHK near KLE Tech"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label>Location</label>
              <input
                className="input"
                list="room-locations"
                placeholder="e.g. Vidyanagar, Hubballi"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                required
              />
              <datalist id="room-locations">
                {EXAMPLE_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>
            <div className="field">
              <label>Monthly Rent (₹)</label>
              <input
                className="input"
                type="number"
                min={0}
                value={form.rent}
                onChange={(e) => setForm({ ...form, rent: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label>Property / Stay Type</label>
              <select
                className="select"
                value={form.stay_type}
                onChange={(e) => setForm({ ...form, stay_type: e.target.value })}
              >
                <option value="pg">PG / Hostel</option>
                <option value="building">Apartment / Building</option>
                <option value="flat">Shared Flat</option>
                <option value="room">Single / Shared Room</option>
              </select>
            </div>
            <div className="field">
              <label>Preferred Tenants</label>
              <select
                className="select"
                value={form.gender_preference}
                onChange={(e) => setForm({ ...form, gender_preference: e.target.value })}
              >
                <option value="any">Any / Co-living</option>
                <option value="male">Boys / Men Only</option>
                <option value="female">Girls / Women Only</option>
              </select>
            </div>
            <div className="field">
              <label>Contact Phone / Note (optional)</label>
              <input
                className="input"
                placeholder="e.g. +91 98765 43210"
                value={form.contact_info}
                onChange={(e) => setForm({ ...form, contact_info: e.target.value })}
              />
            </div>
          </div>
          <div className="field">
            <label>Amenities (comma-separated)</label>
            <input
              className="input"
              placeholder="WiFi, Meals Included, Washing Machine, Geyser, Parking"
              value={form.amenities}
              onChange={(e) => setForm({ ...form, amenities: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Description</label>
            <textarea
              className="textarea"
              placeholder="Describe room sharing options, deposit, timings, or nearby landmarks..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Publish Listing
          </button>
        </form>
      )}

      <form
        className="card"
        onSubmit={(e) => {
          e.preventDefault();
          loadRooms(filters);
        }}
        style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'flex-end' }}
      >
        <div className="field" style={{ flex: '1 1 200px', marginBottom: 0 }}>
          <label>Filter by Location</label>
          <input
            className="input"
            list="room-filter-locations"
            placeholder="e.g. Vidyanagar"
            value={filters.location}
            onChange={(e) => setFilters({ ...filters, location: e.target.value })}
          />
          <datalist id="room-filter-locations">
            {EXAMPLE_LOCATIONS.map((loc) => (
              <option key={loc} value={loc} />
            ))}
          </datalist>
        </div>
        <div className="field" style={{ flex: '0 1 170px', marginBottom: 0 }}>
          <label>Max Rent (₹)</label>
          <input
            className="input"
            type="number"
            min={0}
            placeholder="e.g. 10000"
            value={filters.maxRent}
            onChange={(e) => setFilters({ ...filters, maxRent: e.target.value })}
          />
        </div>
        <div className="field" style={{ flex: '0 1 170px', marginBottom: 0 }}>
          <label>Type</label>
          <select
            className="select"
            value={filters.stayType}
            onChange={(e) => setFilters({ ...filters, stayType: e.target.value })}
          >
            <option value="">All Types</option>
            <option value="pg">PG / Hostel</option>
            <option value="building">Building / Apartment</option>
            <option value="flat">Shared Flat</option>
            <option value="room">Room</option>
          </select>
        </div>
        <button type="submit" className="btn btn-primary">Search</button>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => {
            const empty = { location: '', maxRent: '', stayType: '' };
            setFilters(empty);
            loadRooms(empty);
          }}
        >
          Reset
        </button>
      </form>

      {loading ? (
        <p style={{ color: 'var(--muted)' }}>Loading listings...</p>
      ) : rooms.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <h3 style={{ color: 'var(--navy)', marginBottom: '0.35rem' }}>No listings found</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>
            Property or PG owners can click <strong>List a Property / Room</strong> to post their accommodation.
          </p>
        </div>
      ) : (
        <div className="cards-grid">
          {rooms.map((r) => (
            <article key={r._id} className="card flatmate-card">
              <div className="card-top">
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--navy)' }}>{r.title}</h3>
                  <p style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
                    Posted by {r.owner?.name || 'Member'}{' '}
                    {r.owner?.role === 'owner' && (
                      <span className="tag" style={{ marginLeft: '0.25rem', background: 'var(--surface-soft)', color: 'var(--crimson)' }}>
                        Property / PG Owner
                      </span>
                    )}
                  </p>
                </div>
                <span className="score-badge score-high">₹{r.rent?.toLocaleString()}/mo</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.86rem', color: 'var(--muted)', flexWrap: 'wrap' }}>
                <MapPin size={15} color="#b34b4b" /> <span>{r.location}</span> <span>·</span>
                <span style={{ textTransform: 'uppercase', fontWeight: 600 }}>{r.stay_type}</span>
                {r.gender_preference && r.gender_preference !== 'any' && (
                  <>
                    <span>·</span>
                    <span style={{ textTransform: 'capitalize' }}>
                      {r.gender_preference === 'male' ? 'Boys' : 'Girls'} Only
                    </span>
                  </>
                )}
              </div>

              {r.description && <p style={{ fontSize: '0.88rem' }}>{r.description}</p>}

              {r.contact_info && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem', color: 'var(--navy)', fontWeight: 600 }}>
                  <Phone size={14} color="#b34b4b" /> {r.contact_info}
                </div>
              )}

              {r.amenities?.length > 0 && (
                <div className="tags">
                  {r.amenities.map((a) => (
                    <span key={a} className="tag">
                      {a}
                    </span>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.6rem', marginTop: 'auto' }}>
                {r.owner?._id === user?.id ? (
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => deleteRoom(r._id)}
                  >
                    <Trash2 size={14} /> Delete Listing
                  </button>
                ) : (
                  r.owner?._id && (
                    <button
                      type="button"
                      className="btn btn-navy btn-sm"
                      onClick={() => connectOwner(r.owner._id)}
                    >
                      <UserPlus size={14} /> Connect with Owner
                    </button>
                  )
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
