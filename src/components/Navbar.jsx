import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, LayoutDashboard, History, MessageCircle, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import LogoIcon from './LogoIcon';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Sync menu-open state to document.body for CSS responsive transitions
  useEffect(() => {
    if (menuOpen) {
      document.body.classList.add('menu-open');
    } else {
      document.body.classList.remove('menu-open');
    }
    return () => document.body.classList.remove('menu-open');
  }, [menuOpen]);

  // Close menu on resize to >=901px or Escape
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 901) setMenuOpen(false);
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/');
  };

  const handleNavClick = (e, targetHash) => {
    setMenuOpen(false);
    if (location.pathname === '/') {
      const el = document.querySelector(targetHash);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  // No navbar on the chat page — chat has its own dedicated workspace
  if (location.pathname === '/chat') return null;

  return (
    <>
      {/* Full-screen Backdrop for mobile drawer */}
      <div
        className="vesper-menu-backdrop"
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />

      <header className={`vesper-header ${scrolled ? 'scrolled' : ''}`}>
        {/* Left: Clipo Logo & Brand */}
        <Link
          to="/"
          className="vesper-logo appear appear--scale"
          style={{ '--d': '0.08s', display: 'inline-flex', alignItems: 'center', gap: 10 }}
          aria-label="Clipo AI"
          onClick={() => {
            setMenuOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <LogoIcon size={32} />
          <span>
            Cli<span style={{ color: 'var(--accent-primary, #ffffff)' }}>po</span><span className="vesper-logo-suffix">.ai</span>
          </span>
        </Link>

        {/* Center: Liquid-Metal Pills */}
        <nav className="vesper-nav" id="site-nav" aria-label="Primary">
          {isAuthenticated ? (
            <>
              <Link
                to="/chat"
                className="vesper-nav-pill appear appear--scale"
                style={{ '--d': '0.16s' }}
                onClick={() => setMenuOpen(false)}
              >
                <Sparkles size={14} style={{ marginRight: 6 }} /> Ask AI
              </Link>
              <Link
                to="/dashboard"
                className="vesper-nav-pill appear appear--soft"
                style={{ '--d': '0.28s' }}
                onClick={() => setMenuOpen(false)}
              >
                <LayoutDashboard size={14} style={{ marginRight: 6 }} /> Dashboard
              </Link>
              <Link
                to="/history"
                className="vesper-nav-pill appear appear--scale"
                style={{ '--d': '0.40s' }}
                onClick={() => setMenuOpen(false)}
              >
                <History size={14} style={{ marginRight: 6 }} /> History
              </Link>
              <Link
                to="/feedback"
                className="vesper-nav-pill appear appear--soft"
                style={{ '--d': '0.52s' }}
                onClick={() => setMenuOpen(false)}
              >
                <MessageCircle size={14} style={{ marginRight: 6 }} /> Feedback
              </Link>
            </>
          ) : (
            <>
              <a
                href="/#capabilities"
                className="vesper-nav-pill appear appear--scale"
                style={{ '--d': '0.16s' }}
                onClick={(e) => handleNavClick(e, '#capabilities')}
              >
                Capabilities
              </a>
              <a
                href="/#how-it-works"
                className="vesper-nav-pill appear appear--soft"
                style={{ '--d': '0.28s' }}
                onClick={(e) => handleNavClick(e, '#how-it-works')}
              >
                How It Works
              </a>
              <a
                href="/#faqs"
                className="vesper-nav-pill appear appear--scale"
                style={{ '--d': '0.40s' }}
                onClick={(e) => handleNavClick(e, '#faqs')}
              >
                FAQs
              </a>
              <Link
                to="/subscription"
                className="vesper-nav-pill appear appear--soft"
                style={{ '--d': '0.52s' }}
                onClick={() => setMenuOpen(false)}
              >
                Pricing
              </Link>
            </>
          )}
        </nav>

        {/* Right: Header CTA & Burger */}
        <div className="vesper-header-actions">
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Link
                to="/profile"
                className="vesper-btn vesper-btn-ghost appear appear--scale"
                style={{ '--d': '0.34s', padding: '0 12px', gap: 8 }}
                onClick={() => setMenuOpen(false)}
              >
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    background: '#ffffff',
                    color: '#000000',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    overflow: 'hidden'
                  }}
                >
                  {user?.avatar ? (
                    <img src={user.avatar} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    user?.name?.[0]?.toUpperCase() || 'U'
                  )}
                </div>
                <span style={{ fontSize: '0.82rem' }}>{user?.name?.split(' ')[0] || 'Account'}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="vesper-btn vesper-btn-ghost"
                title="Logout"
                style={{ padding: '0 10px', color: '#f87171' }}
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Link
                to="/login"
                className="vesper-btn vesper-btn-ghost appear appear--scale"
                style={{ '--d': '0.24s' }}
                onClick={() => setMenuOpen(false)}
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="vesper-btn vesper-btn-solid header-cta appear appear--scale"
                style={{ '--d': '0.34s' }}
                onClick={() => setMenuOpen(false)}
              >
                Start for Free
              </Link>
            </div>
          )}

          {/* Burger for Mobile Devices */}
          <button
            className="vesper-burger appear appear--scale"
            style={{ '--d': '0.34s' }}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-controls="site-nav"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>
    </>
  );
}
