// A nickname and an avatar, with no username or password: see sync-codequest.mjs
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { AVATARS } from '../utils/avatars.js';
import { Mascot } from '../components/Mascot.jsx';

export function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [displayName, setDisplayName] = useState('');
  const [avatar, setAvatar] = useState('robot');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await signup({ displayName, avatar });
      navigate(state?.from || '/map');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={{ maxWidth: 520, margin: '20px auto' }}>
      <div style={{ textAlign: 'center', marginBottom: 14 }}>
        <Mascot mood="celebrate" size={86} message="Let's pick a fun coder nickname and avatar!" />
      </div>
      <div className="card">
        <h1 style={{ fontSize: '2rem', marginBottom: 6 }}>Start Your Quest</h1>
        <p style={{ color: 'var(--ink-soft)', marginTop: 0, fontSize: '0.96rem' }}>
          No email or password needed. Pick a nickname, not your real full name. Your work is saved in this browser, so come back on the same device.
        </p>
        {error && <div className="alert-error" style={{ marginBottom: 14 }}>{error}</div>}
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="signup-display">Nickname</label>
            <input
              id="signup-display"
              className="input"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. Cosmic Cat"
              autoComplete="off"
              maxLength={30}
              required
            />
          </div>
          <div className="field">
            <label>Choose your avatar</label>
            <div className="avatar-grid">
              {AVATARS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  title={a.label}
                  aria-label={a.label}
                  aria-pressed={avatar === a.id}
                  className={`avatar-option ${avatar === a.id ? 'selected' : ''}`}
                  onClick={() => setAvatar(a.id)}
                >
                  {a.emoji}
                </button>
              ))}
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-lg">✨ Join CodeQuest!</button>
        </form>
        {api.listPlayers().length > 0 && (
          <p style={{ textAlign: 'center', marginTop: 18, marginBottom: 0 }}>
            Played here before?{' '}
            <Link to="/login" state={state} style={{ color: 'var(--world-css)', fontWeight: 800 }}>Choose your name</Link>
          </p>
        )}
      </div>
    </div>
  );
}
