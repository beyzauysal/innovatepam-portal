import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

function AppLayout() {
  const { isAuthenticated, role, user, logout } = useAuth();

  const navLinkClass = ({ isActive }) =>
    isActive
      ? 'font-medium text-slate-900'
      : 'text-slate-500 hover:text-slate-900';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-base font-bold tracking-tight text-slate-900">
            InnovatEPAM Portal
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            {isAuthenticated ? (
              <>
                <NavLink to="/ideas" className={navLinkClass}>
                  Ideas
                </NavLink>
                {role === 'admin' ? (
                  <NavLink to="/admin/dashboard" className={navLinkClass}>
                    Dashboard
                  </NavLink>
                ) : null}
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  {user?.name}
                  <span className="ml-1 text-slate-400">·</span>
                  <span className="ml-1 capitalize text-slate-500">{role}</span>
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={navLinkClass}>
                  Login
                </NavLink>
                <NavLink
                  to="/register"
                  className="rounded bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700"
                >
                  Register
                </NavLink>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
