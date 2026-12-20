// "Who is playing?" replaces the username and password page: see sync-codequest.mjs
import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Mascot } from '../components/Mascot.jsx';
import { getAvatarEmoji } from '../utils/avatars.js';

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [players, setPlayers] = useState(() => api.listPlayers());
  const [error, setError] = useState('');

  if (!players.length) return <Navigate to="/signup" replace state={state} />;

  async function choose(id) {
    try {
      await login({ id });
      navigate(state?.from || '/map');
    } catch (err) {
      setError(err.message);
    }
  }
  async function remove(p) {
    if (!window.confirm(`Remove ${p.displayName} and all their saved work from this device? This cannot be undone.`)) return;
    await api.removePlayer(p.id);
    setPlayers(api.listPlayers());
  }

  return (
    <div style={{ maxWidth: 460, margin: '30px auto' }}>
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <Mascot mood="happy" size={88} message="Welcome back, coder! Ready to jump back in?" />
      </div>
      <div className="card">
        <h1 style={{ fontSize: '2rem', marginBottom: 14 }}>Who is playing?</h1>
        {error && <div className="alert-error" style={{ marginBottom: 14 }}>{error}</div>}
        <div className="form-stack">
          {players.map((p) => (
            <div key={p.id} style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-purple btn-lg" style={{ flex: 1, minWidth: 0 }} onClick={() => choose(p.id)}>
                {getAvatarEmoji(p.avatar)} {p.displayName}
              </button>
              <button type="button" className="btn btn-soft btn-sm" aria-label={`Remove ${p.displayName}`} onClick={() => remove(p)}>
                Remove
              </button>
            </div>
          ))}
        </div>
        <p style={{ textAlign: 'center', marginTop: 18, marginBottom: 0 }}>
          <Link to="/signup" state={state} className="btn btn-soft">+ New player</Link>
        </p>
      </div>
    </div>
  );
}
