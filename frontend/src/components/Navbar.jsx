import { useEffect, useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Home, Search, Users, Heart, Building2, UserCircle, LogOut, Moon, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => localStorage.getItem('rm_theme') === 'dark');

  useEffect(() => {
    if (dark) {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('rm_theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('rm_theme', 'light');
    }
  }, [dark]);

  const themeBtn = (
    <button
      type="button"
      className="btn btn-outline btn-sm theme-toggle"
      onClick={() => setDark((d) => !d)}
      title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      {dark ? <Sun size={15} color="#f97316" /> : <Moon size={15} color="#7c3aed" />}
      {dark ? 'Light' : 'Dark'}
    </button>
  );

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to={user ? '/discover' : '/'} className="brand">
          <Home size={22} color="#b34b4b" />
          <span>
            Roomie<span className="brand-accent">Match</span>
          </span>
        </Link>

        {user ? (
          <>
            <nav className="nav-links">
              <NavLink to="/discover" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <Search size={16} /> Discover
              </NavLink>
              <NavLink to="/connections" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <Users size={16} /> Connections
              </NavLink>
              <NavLink to="/saved" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <Heart size={16} /> Saved
              </NavLink>
              <NavLink to="/rooms" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <Building2 size={16} /> Rooms
              </NavLink>
              <NavLink to="/profile" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <UserCircle size={16} /> Profile
              </NavLink>
            </nav>

            <div className="nav-actions">
              {themeBtn}
              <span className="user-pill">{user.name}</span>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                <LogOut size={15} /> Logout
              </button>
            </div>
          </>
        ) : (
          <div className="nav-actions">
            {themeBtn}
            <Link to="/auth?mode=login" className="btn btn-outline btn-sm">
              Login
            </Link>
            <Link to="/auth?mode=register" className="btn btn-primary btn-sm">
              Get Started
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
