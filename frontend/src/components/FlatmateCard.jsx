import { useState } from 'react';
import { Heart, MapPin, UserPlus, Check, Clock, ChevronDown, ChevronUp } from 'lucide-react';

export default function FlatmateCard({ flatmate, onToggleFavourite, onConnect, busyAction }) {
  const [showFactors, setShowFactors] = useState(false);
  const { user, age, gender, occupation, bio, location, stay_type, preferences, compatibility, isFavourite, connection } =
    flatmate;

  const score = compatibility?.score ?? 50;
  const scoreClass = score >= 75 ? 'score-high' : score >= 50 ? 'score-mid' : 'score-low';
  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <article className="card flatmate-card">
      <div className="card-top">
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div className="avatar">{initials}</div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--navy)' }}>
              {user?.name}, {age}
            </h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
              {occupation} · {gender} · <span style={{ textTransform: 'capitalize' }}>{user?.role}</span>
            </p>
          </div>
        </div>
        <span className={`score-badge ${scoreClass}`}>{score}% Match</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.86rem', color: 'var(--muted)' }}>
        <MapPin size={15} color="#b34b4b" />
        <span>{location}</span>
        <span>·</span>
        <span style={{ textTransform: 'uppercase', fontWeight: 600 }}>{stay_type}</span>
      </div>

      {bio && <p style={{ fontSize: '0.88rem', color: 'var(--text)' }}>{bio}</p>}

      {preferences && (
        <div className="tags">
          <span className="tag">
            ₹{preferences.budget_min?.toLocaleString()}–₹{preferences.budget_max?.toLocaleString()}
          </span>
          <span className="tag">Food: {preferences.food_habit}</span>
          <span className="tag">Sleep: {preferences.sleep_schedule}</span>
          <span className="tag">Clean: {preferences.cleanliness}</span>
          <span className="tag">Smoking: {preferences.smoking.replace('_', ' ')}</span>
        </div>
      )}

      {compatibility?.factors?.length > 0 && (
        <div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ width: '100%', justifyContent: 'space-between' }}
            onClick={() => setShowFactors((s) => !s)}
          >
            <span>Main Matching Factors</span>
            {showFactors ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>

          {showFactors && (
            <div className="factors-box" style={{ marginTop: '0.5rem' }}>
              {compatibility.factors.map((f) => (
                <div key={f.label} className="factor-row">
                  <span className={f.matched ? 'factor-match' : 'factor-miss'}>
                    {f.matched ? '✓ ' : '• '}
                    {f.label}
                  </span>
                  <span style={{ color: 'var(--muted)', textAlign: 'right' }}>{f.detail}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.6rem', marginTop: 'auto', paddingTop: '0.25rem' }}>
        <button
          type="button"
          className={`btn btn-sm ${isFavourite ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => onToggleFavourite(flatmate)}
          disabled={busyAction}
        >
          <Heart size={15} fill={isFavourite ? 'currentColor' : 'none'} />
          {isFavourite ? 'Saved' : 'Save'}
        </button>

        {!connection && (
          <button
            type="button"
            className="btn btn-navy btn-sm"
            style={{ flex: 1 }}
            onClick={() => onConnect(flatmate)}
            disabled={busyAction}
          >
            <UserPlus size={15} /> Connect
          </button>
        )}

        {connection?.status === 'pending' && (
          <button type="button" className="btn btn-outline btn-sm" style={{ flex: 1 }} disabled>
            <Clock size={15} /> {connection.direction === 'sent' ? 'Request Sent' : 'Respond in Connections'}
          </button>
        )}

        {connection?.status === 'accepted' && (
          <button type="button" className="btn btn-success btn-sm" style={{ flex: 1 }} disabled>
            <Check size={15} /> Connected
          </button>
        )}

        {connection?.status === 'rejected' && (
          <button type="button" className="btn btn-outline btn-sm" style={{ flex: 1 }} disabled>
            Declined
          </button>
        )}
      </div>
    </article>
  );
}
