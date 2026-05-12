import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

function AppLayout() {
  const { isAuthenticated, role, user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-lg font-semibold text-slate-900">
            InnovatEPAM Portal
          </Link>
          <nav className="flex items-center gap-3 text-sm">
            {isAuthenticated ? (
              <>
                <NavLink to="/ideas" className="text-slate-700 hover:text-slate-900">
                  Ideas
                </NavLink>
                {role === 'admin' ? (
                  <NavLink to="/admin" className="text-slate-700 hover:text-slate-900">
                    Admin
                  </NavLink>
                ) : null}
                <span className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-600">
                  {user?.name} ({role})
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded bg-slate-900 px-3 py-1.5 text-white hover:bg-slate-700"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="text-slate-700 hover:text-slate-900">
                  Login
                </NavLink>
                <NavLink to="/register" className="text-slate-700 hover:text-slate-900">
                  Register
                </NavLink>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
