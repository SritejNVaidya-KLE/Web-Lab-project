import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState(searchParams.get('mode') === 'register' ? 'register' : 'login');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const loggedUser = await login(email, password);
        navigate(loggedUser?.role === 'owner' ? '/rooms' : '/discover');
      } else {
        const newUser = await register({ name, email, password, role });
        navigate(newUser?.role === 'owner' ? '/rooms' : '/profile');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container page" style={{ maxWidth: '460px' }}>
      <div className="card" style={{ padding: '1.75rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
          <button type="button" className={`btn ${mode === 'login' ? 'btn-primary' : 'btn-outline'}`} style={{ flex: 1 }}
            onClick={() => { setMode('login'); setError(''); }}>Login</button>
          <button type="button" className={`btn ${mode === 'register' ? 'btn-primary' : 'btn-outline'}`} style={{ flex: 1 }}
            onClick={() => { setMode('register'); setError(''); }}>Register</button>
        </div>

        <h2 style={{ fontWeight: 800, color: 'var(--navy)', marginBottom: '0.35rem' }}>
          {mode === 'login' ? 'Welcome back' : 'Create your RoomieMatch account'}
        </h2>
        <p style={{ fontSize: '0.88rem', color: 'var(--muted)', marginBottom: '1.25rem' }}>
          {mode === 'login' ? 'Sign in to view your flatmate matches and requests.' : 'Start by registering, then set your lifestyle preferences.'}
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <div className="field">
                <label>Full Name</label>
                <input className="input" type="text" placeholder="e.g. Aarav Sharma" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="field">
                <label>I am a</label>
                <select className="select" value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="student">Student</option>
                  <option value="professional">Working Professional</option>
                  <option value="owner">Building / PG Owner</option>
                </select>
              </div>
            </>
          )}

          <div className="field">
            <label>Email Address</label>
            <input className="input" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>

          <div className="field">
            <label>Password</label>
            <input className="input" type="password" placeholder="Minimum 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={submitting}>
            {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
