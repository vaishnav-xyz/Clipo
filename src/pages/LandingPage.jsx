import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import { useAuth } from '../context/AuthContext';
import {
  Globe, Code, Brain, Sparkles, Calculator, Zap, ArrowRight, HelpCircle, ChevronDown
} from 'lucide-react';

const CAPABILITIES = [
  { icon: Globe, name: 'Web Search & Research', color: '#38bdf8', bg: 'rgba(56,189,248,0.1)', desc: 'Real-time web search and synthesized answers with cited sources.' },
  { icon: Code, name: 'Code & Debugging', color: '#a855f7', bg: 'rgba(168,85,247,0.1)', desc: 'Write, debug, refactor, and review code in any programming language.' },
  { icon: Brain, name: 'Deep Reasoning', color: '#6366f1', bg: 'rgba(99,102,241,0.1)', desc: 'Tackle multi-step logic, complex analysis, and technical problem-solving.' },
  { icon: Sparkles, name: 'Writing & Brainstorming', color: '#ec4899', bg: 'rgba(236,72,153,0.1)', desc: 'Draft articles, emails, creative copy, and comprehensive outlines.' },
  { icon: Calculator, name: 'Math & Data Analysis', color: '#22c55e', bg: 'rgba(34,197,94,0.1)', desc: 'Step-by-step calculations, technical proofs, and structured data extraction.' },
  { icon: Zap, name: 'Workflow Automation', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', desc: 'Synthesize documents, extract insights, and streamline daily tasks.' }
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [activeIndex, setActiveIndex] = useState(null);

  // Animation end handlers and fallback after two rAFs as specified
  useEffect(() => {
    const appears = document.querySelectorAll('.appear, .vesper-hero-photo');
    appears.forEach((el) => {
      el.addEventListener('animationend', () => el.classList.add('is-in'), { once: true });
    });

    const r1 = requestAnimationFrame(() => {
      const r2 = requestAnimationFrame(() => {
        let anyRunning = false;
        if (document.getAnimations) {
          const anims = document.getAnimations();
          for (let i = 0; i < anims.length; i++) {
            if (anims[i].playState === 'running' || anims[i].playState === 'finished') {
              anyRunning = true;
              break;
            }
          }
        }
        if (!anyRunning) {
          appears.forEach((el) => el.classList.add('is-in'));
        }
      });
    });

    return () => cancelAnimationFrame(r1);
  }, []);

  const faqs = [
    {
      q: 'What is Clipo AI?',
      a: 'Clipo AI is a next-generation conversational AI and answer engine that combines real-time knowledge, deep reasoning, coding capabilities, and multimodal analysis in one fast, minimalist interface.'
    },
    {
      q: 'How does Clipo compare to traditional search engines?',
      a: 'Instead of scrolling through sponsored links and SEO pages, Clipo synthesizes direct, accurate, and context-rich answers with cited facts, logical steps, and follow-up inquiry.'
    },
    {
      q: 'Can I upload images, documents, and code files?',
      a: 'Yes! Attach screenshots, code snippets, PDFs, diagrams, or notes. Clipo uses advanced vision and document understanding to diagnose issues and answer questions.'
    },
    {
      q: 'Can Clipo assist with software engineering and programming?',
      a: 'Yes, Clipo excels at writing clean code, discovering bugs, generating test cases, refactoring architecture, and explaining complex systems across modern tech stacks.'
    },
    {
      q: 'Is my data private and secure?',
      a: 'Your conversations and data are encrypted in transit and at rest. We never sell your personal inquiries or use your private data without consent.'
    }
  ];

  const scrollToCapabilities = () => {
    const el = document.getElementById('benefits') || document.getElementById('capabilities');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="landing-page" style={{ background: 'transparent', color: '#ffffff' }}>
      <SEO
        title="Clipo AI — Where Knowledge Begins | Next-Gen AI Assistant"
        description="Search, reason, code, and create with Clipo AI. Instant answers, deep reasoning, and smart conversational intelligence."
      />

      {/* Subtle Grain Overlay */}
      <div className="vesper-grain" />

      {/* Navigation */}
      <Navbar />

      {/* Hero Wrapper */}
      <div className="vesper-hero-wrapper" id="top">
        {/* Mid-Centered Hero Area */}
        <main className="vesper-hero">
          <div className="hero-box-wrapper">
            {/* Top Axis Guide Line with Laser Pulse (scrolls naturally with box) */}
            <div className="hero-box-axis-top" />

            {/* Left & Right Flank Guide Lines (scroll naturally with box) */}
            <div className="hero-box-flank-left" />
            <div className="hero-box-flank-right" />

            {/* The Hero Text Box */}
            <div className="hero-text-card appear appear--pop" style={{ '--d': '0.12s' }}>
              <div className="hero-text-card-glow" />

              {/* Corner Reticle Brackets */}
              <div className="card-bracket card-bracket-tl" />
              <div className="card-bracket card-bracket-tr" />
              <div className="card-bracket card-bracket-bl" />
              <div className="card-bracket card-bracket-br" />

              {/* Box Header Telemetry Bar */}
              <div className="hero-card-meta">
                <span className="hero-meta-badge">
                  <span className="hero-meta-dot" />
                  <span>SYS // ONLINE</span>
                </span>
                <span>LATENCY &lt; 1.2s • MULTI-MODEL</span>
              </div>

              {/* Badge */}
              <div className="vesper-badge appear appear--pop" style={{ '--d': '0.22s' }}>
                <svg className="vesper-badge-star" viewBox="0 0 24 24">
                  <path d="M12 2.6C12.55 2.6 12.88 3.15 13.08 4.7c.62 4.7 1.52 5.6 6.22 6.22 1.55.2 2.1.53 2.1 1.08s-.55.88-2.1 1.08c-4.7.62-5.6 1.52-6.22 6.22-.2 1.55-.53 2.1-1.08 2.1s-.88-.55-1.08-2.1c-.62-4.7-1.52-5.6-6.22-6.22C3.15 12.88 2.6 12.55 2.6 12s.55-.88 2.1-1.08c4.7-.62 5.6-1.52 6.22-6.22C11.12 3.15 11.45 2.6 12 2.6Z" />
                </svg>
                <span>Powered by Frontier AI Models</span>
              </div>

              {/* H1 Headline */}
              <h1 className="vesper-h1">
                <span className="vesper-headline-line appear appear--mask" style={{ '--d': '0.42s' }}>
                  Ask <em>anything</em>, create
                </span>
                <span className="vesper-headline-line appear appear--mask" style={{ '--d': '0.62s' }}>
                  everything in seconds.
                </span>
              </h1>

              {/* Lede */}
              <p className="vesper-lede appear appear--soft" style={{ '--d': '0.82s', animationDuration: '1.25s' }}>
                Get direct answers with citations, write and debug code, synthesize documents, and automate complex workflows with next-gen AI.
              </p>

              {/* Action Buttons */}
              <div className="vesper-hero-actions">
                <button
                  onClick={() => navigate(isAuthenticated ? '/chat' : '/register')}
                  className="vesper-btn vesper-btn-solid vesper-hero-btn appear appear--btn"
                  style={{ '--d': '0.96s' }}
                >
                  Start for Free
                </button>
                <button
                  onClick={scrollToCapabilities}
                  className="vesper-btn vesper-btn-ghost-hero vesper-hero-btn appear appear--side"
                  style={{ '--d': '1.10s' }}
                >
                  Explore Capabilities
                </button>
              </div>
            </div>

            {/* Bottom Axis Guide Line with Laser Pulse (scrolls naturally with box) */}
            <div className="hero-box-axis-bottom" />
          </div>
        </main>

        {/* Stats Section */}
        <footer className="vesper-stats">
          {/* 1. Dual-Pill / Workflow Icon */}
          <div className="vesper-stat appear appear--stat" style={{ '--d': '1.12s' }}>
            <svg viewBox="0 0 24 24" fill="none">
              <defs>
                <linearGradient id="vPillGrad1" x1="3" y1="2" x2="14" y2="22" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#3a3a3a" stopOpacity="0.62" />
                </linearGradient>
                <linearGradient id="vPillGrad2" x1="3" y1="2" x2="14" y2="22" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#3a3a3a" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0.62" />
                </linearGradient>
              </defs>
              <rect x="3.4" y="2.6" width="7.2" height="18.8" rx="3.6" fill="url(#vPillGrad1)" />
              <rect x="13.4" y="2.6" width="7.2" height="18.8" rx="3.6" fill="url(#vPillGrad2)" />
              <rect x="9.2" y="10.9" width="5.6" height="2.2" rx="1.1" fill="#4a4a4a" />
            </svg>
            <span>25M+ queries & tasks solved</span>
          </div>

          {/* 2. Download Tile Icon */}
          <div className="vesper-stat appear appear--stat" style={{ '--d': '1.28s' }}>
            <svg viewBox="0 0 24 24" fill="none">
              <rect x="2.4" y="2.4" width="19.2" height="19.2" rx="6.2" fill="#ffffff" />
              <path d="M12 7.1v7.4M8.15 12.35L12 16.2l3.85-3.85" stroke="#111111" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>&lt; 1.2s frontier model latency</span>
          </div>

          {/* 3. Three Avatars Icon */}
          <div className="vesper-stat appear appear--stat" style={{ '--d': '1.44s' }}>
            <svg viewBox="0 0 40 22" fill="none" className="vesper-stat-icon-wide">
              {/* Dark circle with face */}
              <circle cx="10.2" cy="11" r="9.2" fill="#2b2b2b" />
              <polygon points="7.2,4.8 8.8,3.2 9.4,5.4" fill="#2b2b2b" />
              <polygon points="13.2,4.8 11.6,3.2 11.0,5.4" fill="#2b2b2b" />
              <ellipse cx="10.2" cy="12.1" rx="4.15" ry="3.7" fill="#f4f4f4" />
              <circle cx="8.9" cy="11.4" r="0.7" fill="#1a1a1a" />
              <circle cx="11.5" cy="11.4" r="0.7" fill="#1a1a1a" />

              {/* White circle with happy face */}
              <circle cx="20.2" cy="11" r="9.2" fill="#ffffff" />
              <circle cx="17.6" cy="9.8" r="1.7" fill="#111111" />
              <circle cx="22.8" cy="9.8" r="1.7" fill="#111111" />
              <ellipse cx="20.2" cy="12.2" rx="1.1" ry="0.8" fill="#111111" />
              <path d="M18 14c.7 1.1 3.7 1.1 4.4 0" stroke="#111111" strokeWidth="1.2" strokeLinecap="round" />

              {/* Orange circle with 'e' */}
              <circle cx="30.2" cy="11" r="9.2" fill="#f26b1d" />
              <text x="30.2" y="15.1" fontFamily="'Inter', sans-serif" fontSize="12.5" fontWeight="700" fill="#ffffff" textAnchor="middle">e</text>
            </svg>
            <span>500K+ active thinkers & builders</span>
          </div>
        </footer>
      </div>

      {/* Capabilities Section */}
      <section id="capabilities" style={{ padding: '90px 24px 80px', maxWidth: 1200, margin: '0 auto', scrollMarginTop: '80px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
        <div id="benefits" style={{ scrollMarginTop: '80px' }}>
          <div id="how-it-works" style={{ scrollMarginTop: '80px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 12px', borderRadius: 999, background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.25)', marginBottom: 14 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981' }} />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', fontWeight: 600, color: '#10b981', letterSpacing: '0.08em', textTransform: 'uppercase' }}>01 / Capabilities</span>
            </div>
            <h2 className="section-title">
              Explore <span style={{ color: 'var(--accent-primary)' }}>Capabilities</span>
            </h2>
            <p className="section-sub">Engineered to research, write, debug, and reason through your most demanding questions.</p>

          <motion.div
            className="subject-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.05 } } }}
          >
            {CAPABILITIES.map(({ icon: Icon, name, color, bg, desc }) => (
              <motion.button
                key={name}
                className="subject-card"
                onClick={() => navigate(`/chat?prompt=${encodeURIComponent('Help me with ' + name)}`)}
                variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } }}
                whileHover={{ y: -3 }}
                style={{
                  background: 'rgba(255, 255, 255, 0.025)',
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  border: '1px solid rgba(255, 255, 255, 0.08)'
                }}
              >
                <div className="subject-icon" style={{ background: bg }}>
                  <Icon size={20} color={color} />
                </div>
                <div className="subject-name">{name}</div>
                <div className="subject-desc">{desc}</div>
              </motion.button>
            ))}
          </motion.div>
          </div>
        </div>
      </section>

      {/* ══ WeMakeDevs-Style Section 02: Proven Impact & Circuit Lines ══ */}
      <section style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', overflow: 'hidden' }}>
        <div style={{ maxWidth: 1300, margin: '0 auto', padding: '80px 24px 60px', position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 40, flexWrap: 'wrap' }}>
            <div style={{ maxWidth: 640 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 12px', borderRadius: 999, background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.25)', marginBottom: 16 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981' }} />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', fontWeight: 600, color: '#10b981', letterSpacing: '0.08em', textTransform: 'uppercase' }}>02 / PROVEN IMPACT</span>
              </div>
              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(2rem, 4vw, 3.2rem)', fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.02em', color: '#ffffff' }}>
                Where Curiosity turns into <br />
                <span style={{ color: 'var(--text-muted)' }}>Real-world Intelligence.</span>
              </h2>
            </div>

            {/* Circuit Traces Graphic */}
            <div style={{ flex: 1, minWidth: 280, display: 'flex', justifyContent: 'flex-end', opacity: 0.85 }}>
              <svg viewBox="0 0 400 180" fill="none" style={{ width: '100%', maxWidth: 440, filter: 'drop-shadow(0 0 10px rgba(0, 229, 153, 0.25))' }}>
                <path d="M 20 160 L 20 50 Q 20 20 50 20 L 380 20" stroke="rgba(255,255,255,0.12)" strokeWidth="1" strokeDasharray="6 6" />
                <path d="M 50 160 L 50 70 Q 50 40 80 40 L 380 40" stroke="rgba(0,229,153,0.5)" strokeWidth="1" />
                <path d="M 80 160 L 80 90 Q 80 60 110 60 L 380 60" stroke="rgba(56,189,248,0.4)" strokeWidth="1" strokeDasharray="4 6" />
                <path d="M 110 160 L 110 110 Q 110 80 140 80 L 380 80" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                <circle cx="50" cy="20" r="3" fill="#00e599" />
                <circle cx="80" cy="40" r="3" fill="#38bdf8" />
                <circle cx="110" cy="60" r="2.5" fill="#ffffff" opacity="0.6" />
              </svg>
            </div>
          </div>

          {/* 4-column metrics row divided by vertical 1px lines */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            marginTop: 64,
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          }}>
            {[
              { val: '25M+', label: 'TASKS & QUERIES ANSWERED' },
              { val: '< 1.2s', label: 'MEDIAN RESPONSE SPEED' },
              { val: '99.98%', label: 'PLATFORM UPTIME' },
              { val: '500K+', label: 'DEVELOPERS & THINKERS' },
            ].map((stat, idx) => (
              <div
                key={idx}
                style={{
                  padding: '36px 28px',
                  borderRight: '1px solid rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10
                }}
              >
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(2rem, 3vw, 2.75rem)', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.03em' }}>
                  {stat.val}
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faqs" style={{ padding: '80px 24px', maxWidth: 900, margin: '0 auto', scrollMarginTop: '80px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 12px', borderRadius: 999, background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.25)', marginBottom: 14 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#38bdf8' }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', fontWeight: 600, color: '#38bdf8', letterSpacing: '0.08em', textTransform: 'uppercase' }}>03 / Knowledge Base</span>
        </div>
        <h2 className="section-title" style={{ marginBottom: 8 }}>
          Frequently Asked <span style={{ color: 'var(--accent-primary)' }}>Questions</span>
        </h2>
        <p className="section-sub">Everything you need to know about Clipo AI.</p>
        <div>
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              className="faq-item"
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
            >
              <div className="faq-q" onClick={() => setActiveIndex(activeIndex === i ? null : i)}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <HelpCircle size={16} color="var(--accent-primary)" />
                  {faq.q}
                </span>
                <motion.div animate={{ rotate: activeIndex === i ? 180 : 0 }} transition={{ duration: 0.25 }} style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                  <ChevronDown size={18} />
                </motion.div>
              </div>
              <AnimatePresence>
                {activeIndex === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }}
                  >
                    <div className="faq-a">{faq.a}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section id="pricing" style={{ padding: '80px 24px', textAlign: 'center', scrollMarginTop: '80px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 12px', borderRadius: 999, background: 'rgba(236, 72, 153, 0.1)', border: '1px solid rgba(236, 72, 153, 0.25)', marginBottom: 20 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#ec4899' }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', fontWeight: 600, color: '#ec4899', letterSpacing: '0.08em', textTransform: 'uppercase' }}>04 / Get Started</span>
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }} whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }} transition={{ duration: 0.4 }}
          style={{
            maxWidth: 560, margin: '0 auto',
            background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)',
            backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
            borderRadius: 20, padding: '48px 36px'
          }}
        >
          <div style={{ fontSize: '2rem', marginBottom: 14 }}>⚡</div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(1.5rem, 3vw, 2rem)', marginBottom: 12 }}>
            Ready to Experience Next-Gen AI?
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 24, maxWidth: 380, margin: '0 auto 24px' }}>
            {isAuthenticated
              ? 'Jump back into your conversations and explore unlimited answers.'
              : 'Join thousands of creators, engineers, and researchers searching with Clipo AI.'}
          </p>
          {isAuthenticated ? (
            <button onClick={() => navigate('/chat')} className="btn btn-primary">
              Ask AI <Sparkles size={15} />
            </button>
          ) : (
            <button onClick={() => navigate('/register')} className="btn btn-primary">
              Create Free Account <ArrowRight size={15} />
            </button>
          )}
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
