import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Globe, Compass, ChevronDown, Check } from 'lucide-react';

const SEARCH_MODES = [
  {
    id: 'normal',
    label: 'Normal',
    shortLabel: 'Normal',
    description: 'Fast, direct AI response without web search',
    icon: Sparkles,
    color: '#94a3b8',
    glowColor: 'rgba(148, 163, 184, 0.15)',
    badge: null,
  },
  {
    id: 'web',
    label: 'Web Search',
    shortLabel: 'Web',
    description: 'Real-time web browsing & up-to-date facts',
    icon: Globe,
    color: '#06b6d4',
    glowColor: 'rgba(6, 182, 212, 0.2)',
    badge: null,
  },
  {
    id: 'deep',
    label: 'Deep Web Search',
    shortLabel: 'Deep Search',
    description: 'Comprehensive multi-source research & analysis',
    icon: Compass,
    color: '#a855f7',
    glowColor: 'rgba(168, 85, 247, 0.25)',
    badge: null,
  },
];

export default function SearchModeDropdown({ mode = 'normal', setMode, disabled = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const activeMode = SEARCH_MODES.find(m => m.id === mode) || SEARCH_MODES[0];
  const ActiveIcon = activeMode.icon;

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} style={{ position: 'relative', display: 'inline-block' }}>
      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        title={`Search Mode: ${activeMode.label}`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '5px 10px',
          borderRadius: 20,
          background: activeMode.id === 'normal'
            ? 'rgba(255, 255, 255, 0.04)'
            : activeMode.glowColor,
          border: `1px solid ${activeMode.id === 'normal' ? 'rgba(255, 255, 255, 0.1)' : activeMode.color + '55'}`,
          color: activeMode.color,
          fontSize: '0.78rem',
          fontWeight: 600,
          cursor: disabled ? 'not-allowed' : 'pointer',
          transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
          outline: 'none',
          userSelect: 'none',
          boxShadow: activeMode.id !== 'normal' ? `0 0 12px ${activeMode.color}25` : 'none',
        }}
        onMouseEnter={(e) => {
          if (!disabled) {
            e.currentTarget.style.borderColor = activeMode.color;
            e.currentTarget.style.transform = 'translateY(-1px)';
          }
        }}
        onMouseLeave={(e) => {
          if (!disabled) {
            e.currentTarget.style.borderColor = activeMode.id === 'normal' ? 'rgba(255, 255, 255, 0.1)' : activeMode.color + '55';
            e.currentTarget.style.transform = 'translateY(0)';
          }
        }}
      >
        <ActiveIcon size={14} style={{ color: activeMode.color, flexShrink: 0 }} />
        <span className="search-mode-label" style={{ whiteSpace: 'nowrap' }}>
          {activeMode.shortLabel}
        </span>
        <ChevronDown
          size={12}
          style={{
            color: activeMode.color,
            transition: 'transform 0.2s ease',
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            opacity: 0.8
          }}
        />
      </button>

      {/* Floating Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              bottom: 'calc(100% + 8px)',
              right: 0,
              width: 275,
              background: 'rgba(20, 21, 26, 0.96)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              borderRadius: 14,
              boxShadow: '0 16px 40px rgba(0, 0, 0, 0.65), 0 0 1px rgba(255, 255, 255, 0.2) inset',
              padding: 6,
              zIndex: 999,
            }}
          >
            <div style={{
              padding: '6px 10px 6px',
              fontSize: '0.68rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--text-muted, #94a3b8)',
              borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
              marginBottom: 4,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <span>Search Intelligence</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {SEARCH_MODES.map((item) => {
                const ItemIcon = item.icon;
                const isSelected = item.id === mode;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setMode(item.id);
                      setIsOpen(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '8px 10px',
                      borderRadius: 10,
                      background: isSelected ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                      border: isSelected ? `1px solid ${item.color}40` : '1px solid transparent',
                      cursor: 'pointer',
                      textAlign: 'left',
                      width: '100%',
                      transition: 'all 0.15s ease',
                      outline: 'none',
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.background = 'transparent';
                      }
                    }}
                  >
                    <div style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      background: isSelected ? item.glowColor : 'rgba(255, 255, 255, 0.05)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      transition: 'background 0.2s',
                    }}>
                      <ItemIcon size={15} style={{ color: item.color }} />
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        marginBottom: 2
                      }}>
                        <span style={{
                          fontSize: '0.82rem',
                          fontWeight: isSelected ? 700 : 600,
                          color: isSelected ? '#ffffff' : 'var(--text-secondary, #cbd5e1)',
                        }}>
                          {item.label}
                        </span>
                        {item.badge && (
                          <span style={{
                            fontSize: '0.62rem',
                            padding: '1px 5px',
                            borderRadius: 4,
                            background: `${item.color}20`,
                            color: item.color,
                            fontWeight: 600,
                            letterSpacing: '0.02em'
                          }}>
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <div style={{
                        fontSize: '0.7rem',
                        color: 'var(--text-muted, #94a3b8)',
                        lineHeight: 1.25,
                        whiteSpace: 'normal',
                      }}>
                        {item.description}
                      </div>
                    </div>

                    {isSelected && (
                      <Check size={14} style={{ color: item.color, flexShrink: 0, marginLeft: 4 }} />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
