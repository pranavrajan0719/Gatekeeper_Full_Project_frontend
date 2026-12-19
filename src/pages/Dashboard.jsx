
import React, { useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Ban,
  Clock3,
  ArrowUpRight,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const fmt = d =>
  new Date(d).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });

export default function Dashboard() {
  const { user } = useAuth();
  const admin = user?.role === 'ADMIN';

  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  const load = () =>
    api
      .get(admin ? '/admin/overview' : '/user/stats')
      .then(r => {
        setData(r.data);
        setErr('');
      })
      .catch(e =>
        setErr(e.response?.data?.message || 'Could not load dashboard data')
      );

  useEffect(() => {
    load();
  }, []);

  if (!data) {
    return <div className="loading-screen">{err || 'Loading dashboard…'}</div>;
  }

  const cards = admin
    ? [
        ['Total Users', data.totalUsers, 'Registered accounts', Activity, 'blue'],
        ['Requests Today', data.requestsToday, 'Last 24 hours', ArrowUpRight, 'mint'],
        ['Blocked Requests', data.blockedToday, 'Requests rejected', Ban, 'rose'],
        ['Active Rate Rules', data.activeRules, 'Currently enforced', ShieldCheck, 'violet']
      ]
    : [
        ['Requests Made', data.total, 'All recorded requests', Activity, 'blue'],
        ['Allowed', data.allowed, 'Successful requests', CheckCircle2, 'mint'],
        ['Blocked', data.blocked, 'Rate limited requests', Ban, 'rose'],
        ['Current Limit', data.currentLimit ?? '—', 'Requests per window', Clock3, 'violet']
      ];

  const recent = data.recent;
  const chart = admin
    ? (data.distribution || []).map(x => ({
        time: x._id,
        requests: x.count
      }))
    : [];

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            {admin ? 'ADMINISTRATION' : 'PERSONAL WORKSPACE'}
          </div>
          <h1>
            Good morning, {user?.name?.split(' ')[0]} <span className="wave">✦</span>
          </h1>
          <p>
            {admin
              ? 'Here is your API platform overview.'
              : 'Here is your API usage overview.'}
          </p>
        </div>
        <button className="icon-btn" onClick={load}>
          <RefreshCw size={17} />
        </button>
      </div>

      <div className="stat-grid">
        {cards.map(([label, value, sub, Icon, color]) => (
          <div className="stat-card" key={label}>
            <div className="stat-top">
              <span>{label}</span>
              <span className={`stat-icon ${color}`}>
                <Icon size={18} />
              </span>
            </div>
            <div className="stat-value">{value}</div>
            <div className="stat-sub">{sub}</div>
          </div>
        ))}
      </div>

      <div className="content-grid">
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h3>{admin ? 'Endpoint Distribution' : 'Recent API Activity'}</h3>
              <p>
                {admin
                  ? 'Requests grouped by endpoint'
                  : 'Your latest API request activity'}
              </p>
            </div>
            <span className="live-label"><i /> LIVE DATA</span>
          </div>

          {admin && chart.length ? (
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={chart}>
                  <defs>
                    <linearGradient id="fillBlue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3868d9" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="#3868d9" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f6" />
                  <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="requests"
                    stroke="#3868d9"
                    fill="url(#fillBlue)"
                    strokeWidth={2.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="activity-list">
              {(recent || []).slice(0, 6).map((r, i) => (
                <div className="activity-row" key={r._id || i}>
                  <span className={`activity-mark ${r.status === 'BLOCKED' ? 'blocked' : ''}`}>
                    {r.status === 'BLOCKED'
                      ? <Ban size={15} />
                      : <CheckCircle2 size={15} />}
                  </span>
                  <div className="activity-main">
                    <b>{r.method} {r.endpoint}</b>
                    <small>
                      {admin ? (r.user?.name || 'Unknown user') : 'Protected API request'}
                    </small>
                  </div>
                  <span className={`pill ${r.status === 'BLOCKED' ? 'pill-red' : 'pill-green'}`}>
                    {r.status}
                  </span>
                  <time>{fmt(r.createdAt)}</time>
                </div>
              ))}

              {!recent?.length && (
                <div className="empty-state">
                  No API requests yet. Try the API Console to create activity.
                </div>
              )}
            </div>
          )}
        </section>

        <section className="panel side-panel">
          <div className="panel-heading">
            <div>
              <h3>Security status</h3>
              <p>Gatekeeper protection</p>
            </div>
            <ShieldCheck color="#269b69" />
          </div>

          <div className="health-status">
            <span className="health-check"><CheckCircle2 size={20} /></span>
            <div>
              <b>Protection active</b>
              <small>JWT authentication enabled</small>
            </div>
          </div>

          <div className="health-status">
            <span className="health-check"><CheckCircle2 size={20} /></span>
            <div>
              <b>Database connected</b>
              <small>MongoDB persistence</small>
            </div>
          </div>

          <div className="security-tip">
            <b>Security insight</b>
            <p>
              Requests are checked against active database-backed rules before
              protected endpoint processing.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
