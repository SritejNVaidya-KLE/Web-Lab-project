import { useEffect, useState } from 'react';
import { apiFetch } from '../api';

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

export default function ProfileSetup() {
  const [form, setForm] = useState({
    name: '', role: 'student', age: '', gender: 'Male', occupation: '', location: '', stay_type: 'flat', bio: '',
    budget_min: 5000, budget_max: 15000, food_habit: 'both', smoking: 'no', drinking: 'prefer_not', sleep_schedule: 'flexible', cleanliness: 'medium',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    apiFetch('/profile/me')
      .then((data) => {
        setForm((prev) => ({
          ...prev,
          name: data.user?.name || '',
          role: data.user?.role || 'student',
          ...(data.profile ? { age: data.profile.age ?? '', gender: data.profile.gender || 'Male', occupation: data.profile.occupation || '', location: data.profile.location || '', stay_type: data.profile.stay_type || 'flat', bio: data.profile.bio || '' } : {}),
          ...(data.preference ? { budget_min: data.preference.budget_min ?? 5000, budget_max: data.preference.budget_max ?? 15000, food_habit: data.preference.food_habit || 'both', smoking: data.preference.smoking || 'no', drinking: data.preference.drinking || 'prefer_not', sleep_schedule: data.preference.sleep_schedule || 'flexible', cleanliness: data.preference.cleanliness || 'medium' } : {}),
        }));
      })
      .catch((err) => setMessage({ type: 'error', text: err.message }))
      .finally(() => setLoading(false));
  }, []);

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setSaving(true);
    try {
      await apiFetch('/profile/me', { method: 'PUT', body: JSON.stringify(form) });
      setMessage({ type: 'success', text: 'Profile and preferences saved! Your compatibility scores are updated.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="container page"><p style={{ color: 'var(--muted)' }}>Loading your profile...</p></div>;

  return (
    <div className="container page" style={{ maxWidth: '820px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile & Preferences</h1>
          <p className="page-subtitle">Complete your personal details and lifestyle preferences to get accurate compatibility scores.</p>
        </div>
      </div>

      {message.text && <div className={`alert ${message.type === 'error' ? 'alert-error' : 'alert-success'}`}>{message.text}</div>}

      <form className="card" onSubmit={handleSubmit} style={{ padding: '1.75rem' }}>
        <h3 style={{ marginBottom: '1rem', color: 'var(--navy)' }}>Personal Details</h3>
        <div className="form-grid">
          <div className="field"><label>Full Name</label><input className="input" value={form.name} onChange={(e) => updateField('name', e.target.value)} required /></div>
          <div className="field"><label>Role</label><select className="select" value={form.role} onChange={(e) => updateField('role', e.target.value)}><option value="student">Student</option><option value="professional">Working Professional</option><option value="owner">Building / PG Owner</option></select></div>
          <div className="field"><label>Age</label><input className="input" type="number" min={16} max={100} value={form.age} onChange={(e) => updateField('age', e.target.value)} required /></div>
          <div className="field"><label>Gender</label><select className="select" value={form.gender} onChange={(e) => updateField('gender', e.target.value)}><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></div>
          <div className="field"><label>Occupation / Course</label><input className="input" placeholder="e.g. B.Tech CSE / Software Engineer" value={form.occupation} onChange={(e) => updateField('occupation', e.target.value)} required /></div>
          <div className="field"><label>Preferred Location / City</label><input className="input" list="example-locations" placeholder="e.g. Vidyanagar, Hubballi" value={form.location} onChange={(e) => updateField('location', e.target.value)} required /><datalist id="example-locations">{EXAMPLE_LOCATIONS.map((loc) => <option key={loc} value={loc} />)}</datalist></div>
          <div className="field"><label>Preferred Stay Type</label><select className="select" value={form.stay_type} onChange={(e) => updateField('stay_type', e.target.value)}><option value="flat">Shared Flat</option><option value="room">Single / Shared Room</option><option value="pg">PG / Hostel</option></select></div>
        </div>
        <div className="field"><label>Short Bio</label><textarea className="textarea" placeholder="Tell potential flatmates about your routine, hobbies..." value={form.bio} onChange={(e) => updateField('bio', e.target.value)} /></div>

        <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '1.25rem 0' }} />

        <h3 style={{ marginBottom: '1rem', color: 'var(--navy)' }}>Lifestyle & Budget Preferences</h3>
        <div className="form-grid">
          <div className="field"><label>Minimum Monthly Budget (₹)</label><input className="input" type="number" min={0} value={form.budget_min} onChange={(e) => updateField('budget_min', e.target.value)} required /></div>
          <div className="field"><label>Maximum Monthly Budget (₹)</label><input className="input" type="number" min={0} value={form.budget_max} onChange={(e) => updateField('budget_max', e.target.value)} required /></div>
          <div className="field"><label>Food Habit</label><select className="select" value={form.food_habit} onChange={(e) => updateField('food_habit', e.target.value)}><option value="veg">Vegetarian</option><option value="non-veg">Non-Vegetarian</option><option value="both">Both / Flexible</option></select></div>
          <div className="field"><label>Smoking</label><select className="select" value={form.smoking} onChange={(e) => updateField('smoking', e.target.value)}><option value="no">No</option><option value="yes">Yes</option><option value="prefer_not">Prefer not to say / Flexible</option></select></div>
          <div className="field"><label>Drinking</label><select className="select" value={form.drinking} onChange={(e) => updateField('drinking', e.target.value)}><option value="no">No</option><option value="yes">Yes</option><option value="prefer_not">Prefer not to say / Flexible</option></select></div>
          <div className="field"><label>Sleep Schedule</label><select className="select" value={form.sleep_schedule} onChange={(e) => updateField('sleep_schedule', e.target.value)}><option value="early">Early Bird</option><option value="flexible">Flexible</option><option value="late">Night Owl</option></select></div>
          <div className="field"><label>Cleanliness Level</label><select className="select" value={form.cleanliness} onChange={(e) => updateField('cleanliness', e.target.value)}><option value="low">Relaxed</option><option value="medium">Moderate</option><option value="high">Very Neat</option></select></div>
        </div>

        <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Profile & Preferences'}</button>
        </div>
      </form>
    </div>
  );
}
