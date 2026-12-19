
import React from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Shield,
  LayoutDashboard,
  Code2,
  History,
  Users,
  SlidersHorizontal,
  Activity,
  Settings,
  LogOut,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const location = useLocation();

  const admin = user?.role === 'ADMIN';

  const links = admin
    ? [
        ['Overview', '/dashboard', LayoutDashboard],
        ['Users', '/users', Users],
        ['Rate Limits', '/rate-limits', SlidersHorizontal],
        ['API Usage', '/usage', Activity],
        ['Audit Log', '/audit', History]
      ]
    : [
        ['Overview', '/dashboard', LayoutDashboard],
        ['API Console', '/console', Code2],
        ['Usage History', '/usage', History],
        ['Profile', '/profile', Settings]
      ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon"><Shield size={21} /></span>
          <span>Gatekeeper<small>API SECURITY</small></span>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav>
          {links.map(([label, to, Icon]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                isActive ? 'nav-link active' : 'nav-link'
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="secure-note">
            <span className="status-dot" /> All systems operational
          </div>

          <button
            className="nav-link logout"
            onClick={() => {
              logout();
              nav('/login');
            }}
          >
            <LogOut size={17} /> Logout
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span>{' '}
            {links.find(x => x[1] === location.pathname)?.[0] || 'Dashboard'}
          </div>

          <div className="user-menu">
            <div className="avatar">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <b>{user?.name}</b>
              <small>{user?.role}</small>
            </div>
            <ChevronDown size={15} />
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
