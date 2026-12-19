
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Shield,
  LockKeyhole,
  Activity,
  Server,
  ChartNoAxesCombined
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function AuthPage({ register = false }) {
  const { login, register: signup } = useAuth();
  const nav = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'USER',
    adminCode: ''
  });

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      const user = register
        ? await signup(form)
        : await login({
            email: form.email,
            password: form.password
          });

      nav(user.role === 'ADMIN' ? '/dashboard' : '/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to connect to the server. Check that the backend is running.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <div className="brand-icon large">
          <Shield size={28} />
        </div>
        <div>
          <h1>Gatekeeper</h1>
          <p>API access, controlled.</p>
        </div>
      </div>

      <div className="auth-grid">
        <section className="auth-panel">
          <div className="auth-card">
            <div className="eyebrow">SECURE ACCESS PORTAL</div>

            <h2>{register ? 'Create your account' : 'Welcome back'}</h2>

            <p className="muted">
              {register
                ? 'Set up your Gatekeeper workspace.'
                : 'Sign in to continue to your dashboard.'}
            </p>

            <form onSubmit={submit}>
              {register && (
                <label>
                  Full name
                  <input
                    name="name"
                    value={form.name}
                    onChange={change}
                    placeholder="Your name"
                    required
                  />
                </label>
              )}

              <label>
                Email address
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={change}
                  placeholder="you@example.com"
                  required
                />
              </label>

              <label>
                Password
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={change}
                  placeholder="At least 8 characters"
                  minLength="8"
                  required
                />
              </label>

              {register && (
                <>
                  <label>
                    Account role
                    <select
                      name="role"
                      value={form.role}
                      onChange={change}
                    >
                      <option value="USER">User</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </label>

                  {form.role === 'ADMIN' && (
                    <label>
                      Admin invite code
                      <input
                        name="adminCode"
                        value={form.adminCode}
                        onChange={change}
                        placeholder="Enter admin invite code"
                        required
                      />
                    </label>
                  )}
                </>
              )}

              {error && <div className="error-box">{error}</div>}

              <button className="primary-btn full" disabled={busy}>
                {busy
                  ? 'Please wait…'
                  : register
                    ? 'Create account'
                    : 'Sign in'}
                <span> →</span>
              </button>
            </form>

            <div className="auth-switch">
              {register
                ? 'Already have an account?'
                : 'New to Gatekeeper?'}{' '}
              <Link to={register ? '/login' : '/register'}>
                {register ? 'Sign in' : 'Create an account'}
              </Link>
            </div>

            <div className="auth-foot">
              <LockKeyhole size={14} />
              Secure login with JWT authentication
            </div>
          </div>
        </section>

        <section className="auth-visual">
          <div className="visual-orbit orbit-one" />
          <div className="visual-orbit orbit-two" />

          <div className="api-core">
            <Shield size={38} />
            <b>API</b>
          </div>

          <div className="visual-node node-user">♙</div>
          <div className="visual-node node-server"><Server /></div>
          <div className="visual-node node-chart">
            <ChartNoAxesCombined />
          </div>
          <div className="visual-node node-activity"><Activity /></div>

          <div className="visual-copy">
            <span>GATEKEEPER SECURITY</span>
            <h2>
              Control access.
              <br />
              Protect every request.
            </h2>
            <p>
              Intelligent API rate limiting and real-time usage visibility.
            </p>
          </div>
        </section>
      </div>

      <div className="auth-copyright">
        © 2026 Gatekeeper · Secure. Monitor. Control.
      </div>
    </div>
  );
}
