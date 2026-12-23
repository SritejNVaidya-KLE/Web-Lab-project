import { useEffect, useState } from 'react';
import { Check, X, MessageCircle, Send } from 'lucide-react';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Connections() {
  const { user } = useAuth();
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeChatUser, setActiveChatUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatText, setChatText] = useState('');
  const [sending, setSending] = useState(false);

  async function loadConnections() {
    setLoading(true);
    try {
      const data = await apiFetch('/connections');
      setConnections(data.connections || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadConnections(); }, []);

  async function respond(id, status) {
    try {
      await apiFetch(`/connections/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      loadConnections();
    } catch (err) {
      setError(err.message);
    }
  }

  async function openChat(otherUser) {
    setActiveChatUser(otherUser);
    try {
      const data = await apiFetch(`/messages/${otherUser.id}`);
      setMessages(data.messages || []);
    } catch (err) {
      setError(err.message);
    }
  }

  async function sendMessage(e) {
    e.preventDefault();
    if (!chatText.trim() || !activeChatUser) return;
    setSending(true);
    try {
      const data = await apiFetch(`/messages/${activeChatUser.id}`, {
        method: 'POST',
        body: JSON.stringify({ text: chatText }),
      });
      setMessages((prev) => [...prev, data.message]);
      setChatText('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  const incoming = connections.filter((c) => c.direction === 'received' && c.status === 'pending');
  const sent = connections.filter((c) => c.direction === 'sent' && c.status === 'pending');
  const accepted = connections.filter((c) => c.status === 'accepted');

  return (
    <div className="container page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Connections & Chat</h1>
          <p className="page-subtitle">Manage incoming requests and message your accepted flatmates.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p style={{ color: 'var(--muted)' }}>Loading connections...</p>
      ) : (
        <div className="connections-layout">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <section className="card">
              <h3 style={{ marginBottom: '0.75rem', color: 'var(--navy)' }}>Incoming Requests ({incoming.length})</h3>
              {incoming.length === 0 ? (
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>No pending incoming requests.</p>
              ) : (
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {incoming.map((c) => (
                    <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', borderRadius: '10px', background: 'var(--bg)' }}>
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{c.otherUser.name}</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{c.otherUser.profile?.location || 'Location not set'} · {c.otherUser.role}</div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button type="button" className="btn btn-success btn-sm" onClick={() => respond(c.id, 'accepted')}><Check size={14} /> Accept</button>
                        <button type="button" className="btn btn-danger-outline btn-sm" onClick={() => respond(c.id, 'rejected')}><X size={14} /> Reject</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="card">
              <h3 style={{ marginBottom: '0.75rem', color: 'var(--navy)' }}>Connected Flatmates ({accepted.length})</h3>
              {accepted.length === 0 ? (
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>No accepted connections yet. Send requests from the Discover page!</p>
              ) : (
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {accepted.map((c) => (
                    <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', borderRadius: '10px', background: 'var(--bg)' }}>
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{c.otherUser.name}</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{c.otherUser.profile?.occupation || c.otherUser.role} · {c.otherUser.profile?.location || ''}</div>
                      </div>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => openChat(c.otherUser)}><MessageCircle size={14} /> Chat</button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {sent.length > 0 && (
              <section className="card">
                <h3 style={{ marginBottom: '0.75rem', color: 'var(--navy)' }}>Sent Requests ({sent.length})</h3>
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  {sent.map((c) => (
                    <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0.75rem', borderRadius: '8px', background: 'var(--bg)', fontSize: '0.9rem' }}>
                      <span style={{ fontWeight: 600 }}>{c.otherUser.name}</span>
                      <span style={{ color: 'var(--muted)' }}>Pending</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <section className="card chat-box">
            <h3 style={{ marginBottom: '0.75rem', color: 'var(--navy)' }}>
              {activeChatUser ? `Chat with ${activeChatUser.name}` : 'Select a connected flatmate to chat'}
            </h3>
            <div className="chat-messages">
              {!activeChatUser ? (
                <p style={{ color: 'var(--muted)', margin: 'auto', textAlign: 'center', fontSize: '0.9rem' }}>
                  Click <strong>Chat</strong> next to any accepted connection to start discussing accommodation details.
                </p>
              ) : messages.length === 0 ? (
                <p style={{ color: 'var(--muted)', margin: 'auto', textAlign: 'center', fontSize: '0.9rem' }}>
                  No messages yet. Say hello to {activeChatUser.name}!
                </p>
              ) : (
                messages.map((m) => (
                  <div key={m._id} className={`chat-bubble ${m.sender === user?.id ? 'chat-mine' : 'chat-theirs'}`}>
                    {m.text}
                  </div>
                ))
              )}
            </div>
            {activeChatUser && (
              <form onSubmit={sendMessage} style={{ display: 'flex', gap: '0.5rem' }}>
                <input className="input" placeholder="Type a message..." value={chatText} onChange={(e) => setChatText(e.target.value)} />
                <button type="submit" className="btn btn-primary" disabled={sending}><Send size={15} /></button>
              </form>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
