import { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function Login() {
  const { login, dispatch } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-logo">
          <span className="auth-logo-icon">🛡</span>
          <span className="auth-logo-text">XPCode</span>
        </div>
        <p className="auth-subtitle">Earn XP. Level Up. Dominate.</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label className="auth-label">EMAIL</label>
            <input
              className="auth-input"
              type="email"
              placeholder="agent@xpcode.io"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="auth-field">
            <label className="auth-label">PASSWORD</label>
            <input
              className="auth-input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className="auth-error">{error}</p>}

          <button className="auth-btn" type="submit" disabled={loading}>
            {loading ? 'AUTHENTICATING…' : 'ENTER THE FIELD'}
          </button>
        </form>

        <p className="auth-switch">
          No account?{' '}
          <button
            className="auth-link"
            onClick={() => dispatch({ type: 'SET_AUTH_PAGE', payload: 'register' })}
          >
            Register
          </button>
        </p>
      </div>
    </div>
  );
}
