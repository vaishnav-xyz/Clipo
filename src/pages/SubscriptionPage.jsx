import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Check, X, Zap, Crown, Building2, ArrowRight,
  MessageSquare, Image, Globe, Brain, Shield, Headphones,
  ChevronDown, HelpCircle, Star, Infinity as InfinityIcon, Clock, Users,
  Database, TrendingUp, Code, Mic, FileText, LayoutDashboard, Share2
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import { useAuth } from '../context/AuthContext';




const HIGHLIGHTS = [
  { icon: Brain, title: 'Frontier AI', desc: 'Access advanced reasoning models for deeper, comprehensive answers.' },
  { icon: InfinityIcon, title: 'No Limits', desc: 'Unlimited messages and chat history for uninterrupted intelligence & research.' },
  { icon: Globe, title: 'Web Search', desc: 'Real-time web search integration for verified, up-to-date answers.' },
  { icon: Shield, title: 'Priority Support', desc: 'Get faster responses and dedicated high-throughput infrastructure.' },
];

const FAQS = [
  { q: 'Can I cancel my subscription at any time?', a: 'Absolutely! You can cancel or downgrade your subscription at any time from your account settings. There are no contracts or hidden fees.' },
  { q: 'What payment methods do you accept?', a: 'We accept all major credit and debit cards, UPI, and select digital wallets. All payments are securely processed through Stripe.' },
  { q: 'Is there a student discount?', a: 'Yes! Students with a valid .edu email address get 40% off Pro plans. Contact us to verify your student status and claim the discount.' },
  { q: 'What happens when I hit the free tier message limit?', a: 'You\'ll receive a notification when you\'re close to the limit. Once reached, you can wait for the daily reset or upgrade to Pro for unlimited messages.' },
  { q: 'Can I switch between monthly and yearly billing?', a: 'Yes, you can switch at any time. When switching to yearly, you\'ll receive a prorated credit for your remaining monthly billing period.' },
];


export default function SubscriptionPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [activeFaq, setActiveFaq] = useState(null);
  const [hoveredPlan, setHoveredPlan] = useState(null);
  const [planType, setPlanType] = useState('personal'); // 'personal' or 'business'

  const plans = [
    {
      id: 'free',
      name: 'Free',
      icon: Sparkles,
      monthlyPrice: 0,
      yearlyPrice: 0,
      accent: '#6366f1',
      accentBg: 'rgba(99,102,241,0.06)',
      accentBorder: 'rgba(99,102,241,0.2)',
      description: 'See what AI can do',
      badge: null,
      type: 'personal',
      features: [
        { text: 'Core models (General & Educational)', icon: Sparkles },
        { text: '50 messages per day', icon: MessageSquare },
        { text: 'Basic file & image attachments', icon: Image },
        { text: '7-day chat history log', icon: Clock },
      ],
      cta: 'Current Plan',
      ctaStyle: 'ghost',
    },
    {
      id: 'go',
      name: 'Go',
      icon: Zap,
      monthlyPrice: 5,
      yearlyPrice: 39,
      accent: '#4f8ef7',
      accentBg: 'rgba(79,142,247,0.06)',
      accentBorder: 'rgba(79,142,247,0.2)',
      description: 'Keep chatting with expanded access',
      badge: null,
      type: 'personal',
      features: [
        { text: 'Core models (General & Educational)', icon: Sparkles },
        { text: '200 messages per day', icon: MessageSquare },
        { text: 'Basic file & image attachments', icon: Image },
        { text: 'Voice typing input support', icon: Mic },
        { text: '30-day chat history log', icon: Clock },
      ],
      cta: 'Upgrade to Go',
      ctaStyle: 'dark',
    },
    {
      id: 'plus',
      name: 'Plus',
      icon: Sparkles,
      monthlyPrice: 20,
      yearlyPrice: 160,
      originalMonthlyPrice: 25,
      originalYearlyPrice: 240,
      accent: '#10a37f', // Green accent matching OpenAI/Plus style
      accentBg: 'rgba(16,163,127,0.08)',
      accentBorder: 'rgba(16,163,127,0.3)',
      description: 'Unlock the full experience',
      badge: 'POPULAR',
      type: 'personal',
      features: [
        { text: 'Advanced models (GPT-4o & Claude)', icon: Sparkles },
        { text: 'Unlimited messages', icon: Infinity },
        { text: 'Real-time Web Search', icon: Globe },
        { text: 'Voice typing & larger file uploads', icon: Mic },
        { text: 'Image analysis & uploads', icon: Image },
        { text: 'Unlimited chat history log', icon: Clock },
      ],
      cta: 'Upgrade to Plus',
      ctaStyle: 'primary',
    },
    {
      id: 'pro',
      name: 'Pro',
      icon: Crown,
      monthlyPrice: 120,
      yearlyPrice: 999,
      accent: '#ea580c', // Orange accent for Pro
      accentBg: 'rgba(234,88,12,0.06)',
      accentBorder: 'rgba(234,88,12,0.2)',
      description: 'Maximize your productivity',
      badge: 'PRO',
      type: 'personal',
      features: [
        { text: 'Everything in Plus and:', icon: Sparkles },
        { text: 'Highest tier reasoning models (o1)', icon: Brain },
        { text: 'Prioritized fast response speed', icon: Zap },
        { text: 'Export chats to PDF/Markdown', icon: FileText },
        { text: 'Developer API key credentials', icon: Code },
      ],
      cta: 'Upgrade to Pro',
      ctaStyle: 'dark',
    },
    {
      id: 'team',
      name: 'Team',
      icon: Users,
      monthlyPrice: 25,
      yearlyPrice: 240,
      accent: '#14b8a6',
      accentBg: 'rgba(20,184,166,0.06)',
      accentBorder: 'rgba(20,184,166,0.2)',
      description: 'Collaborative workspaces and tools for teams.',
      badge: null,
      type: 'business',
      features: [
        { text: 'Everything in Pro tier', icon: Sparkles },
        { text: 'Collaborative shared folders & workspaces', icon: Users },
        { text: 'Centralized admin controls dashboard', icon: LayoutDashboard },
        { text: 'Shared team chat session logs', icon: Share2 },
      ],
      cta: 'Contact Sales',
      ctaStyle: 'dark',
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      icon: Building2,
      monthlyPrice: 49,
      yearlyPrice: 399,
      accent: '#14b8a6',
      accentBg: 'rgba(20,184,166,0.08)',
      accentBorder: 'rgba(20,184,166,0.3)',
      description: 'Custom models, SLAs, and security for organizations.',
      badge: 'Best Value',
      type: 'business',
      features: [
        { text: 'Custom educational model integrations', icon: Sparkles },
        { text: 'Custom training data & knowledge base', icon: Database },
        { text: 'Dedicated support & custom SLAs', icon: Shield },
        { text: 'Enterprise API access & webhooks', icon: Code },
      ],
      cta: 'Contact Sales',
      ctaStyle: 'primary',
    },
  ];

  const filteredPlans = plans.filter(p => p.type === planType);

  const isYearly = billingCycle === 'yearly';

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      <SEO
        title="Pricing & Plans"
        description="Choose the perfect Clipo AI plan for your workflow and research. Free, Plus, and Enterprise tiers available."
      />
      <Navbar />

      {/* Hero Section */}
      <section style={{
        padding: '140px 24px 60px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Ambient glow */}
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 600, height: 600,
          background: 'radial-gradient(circle, rgba(255,255,255,0.04) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 20, padding: '5px 14px', marginBottom: 24
          }}
        >
          <Crown size={13} color="#ffffff" />
          <span style={{ fontSize: '0.8rem', color: '#ffffff', fontWeight: 500 }}>
            Flexible plans for thinkers, researchers & builders
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          style={{
            fontFamily: 'var(--font-heading)', fontSize: 'clamp(2rem, 5vw, 3.2rem)',
            fontWeight: 800, marginBottom: 16, lineHeight: 1.15
          }}
        >
          Choose Your{' '}
          <span style={{
            background: 'linear-gradient(135deg, #ffffff, #a1a1aa)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
          }}>
            Intelligence Plan
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: 540, margin: '0 auto 40px' }}
        >
          Start free and upgrade as your workload scales. Every plan includes our state-of-the-art conversational engine.
        </motion.p>

        {/* Billing & Plan Type Selectors */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 16,
          marginTop: 8
        }}>
          {/* Billing Toggle */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 12,
              background: 'var(--bg-card)', border: '1px solid var(--border-glass)',
              borderRadius: 'var(--radius-full)', padding: '4px 6px'
            }}
          >
            <button
              onClick={() => setBillingCycle('monthly')}
              style={{
                padding: '8px 20px', borderRadius: 'var(--radius-full)', border: 'none',
                background: !isYearly ? 'var(--accent-primary)' : 'transparent',
                color: !isYearly ? 'var(--bg-primary)' : 'var(--text-muted)',
                fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer',
                transition: 'all 0.25s', fontFamily: 'var(--font-body)'
              }}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              style={{
                padding: '8px 20px', borderRadius: 'var(--radius-full)', border: 'none',
                background: isYearly ? 'var(--accent-primary)' : 'transparent',
                color: isYearly ? 'var(--bg-primary)' : 'var(--text-muted)',
                fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer',
                transition: 'all 0.25s', fontFamily: 'var(--font-body)',
                display: 'flex', alignItems: 'center', gap: 6
              }}
            >
              Yearly
              <span style={{
                background: 'rgba(34,197,94,0.15)', color: '#22c55e',
                padding: '2px 8px', borderRadius: 10, fontSize: '0.7rem', fontWeight: 700
              }}>
                Save 30%
              </span>
            </button>
          </motion.div>

          {/* Personal/Business Selector Slider */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.35 }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 12,
              background: 'var(--bg-card)', border: '1px solid var(--border-glass)',
              borderRadius: 'var(--radius-full)', padding: '4px 6px'
            }}
          >
            <button
              onClick={() => setPlanType('personal')}
              style={{
                padding: '8px 20px', borderRadius: 'var(--radius-full)', border: 'none',
                background: planType === 'personal' ? 'var(--accent-primary)' : 'transparent',
                color: planType === 'personal' ? 'var(--bg-primary)' : 'var(--text-muted)',
                fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer',
                transition: 'all 0.25s', fontFamily: 'var(--font-body)'
              }}
            >
              Personal
            </button>
            <button
              onClick={() => setPlanType('business')}
              style={{
                padding: '8px 20px', borderRadius: 'var(--radius-full)', border: 'none',
                background: planType === 'business' ? 'var(--accent-primary)' : 'transparent',
                color: planType === 'business' ? 'var(--bg-primary)' : 'var(--text-muted)',
                fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer',
                transition: 'all 0.25s', fontFamily: 'var(--font-body)'
              }}
            >
              Business
            </button>
          </motion.div>
        </div>

      </section>

      {/* Pricing Cards */}
      <section style={{ padding: '0 24px 80px', maxWidth: 1200, margin: '0 auto', width: '100%' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 24,
          alignItems: 'stretch'
        }}>
          {filteredPlans.map((plan, i) => {
            const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
            const isPlus = plan.id === 'plus';
            const isFree = plan.id === 'free';
            const isPro = plan.id === 'pro';

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                onMouseEnter={() => setHoveredPlan(plan.id)}
                onMouseLeave={() => setHoveredPlan(null)}
                style={{
                  position: 'relative',
                  background: 'var(--bg-secondary)',
                  border: `1px solid ${isPlus ? 'var(--accent-blue)' : 'var(--border-glass)'}`,
                  borderRadius: 20,
                  padding: '32px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'all 0.3s ease',
                  transform: hoveredPlan === plan.id ? 'translateY(-4px)' : 'translateY(0)',
                  boxShadow: hoveredPlan === plan.id
                    ? '0 12px 32px rgba(0,0,0,0.25)'
                    : 'none'
                }}
              >
                {/* Plan Header */}
                <div style={{ marginBottom: 20, position: 'relative' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <h3 style={{
                      fontFamily: 'var(--font-body)', fontSize: '1.6rem',
                      fontWeight: 700, color: 'var(--text-primary)'
                    }}>
                      {plan.name}
                    </h3>
                    {plan.badge && (
                      <span style={{
                        background: isPlus ? 'rgba(79,142,247,0.15)' : 'rgba(255,255,255,0.08)',
                        color: isPlus ? 'var(--accent-blue)' : 'var(--text-secondary)',
                        padding: '3px 10px', borderRadius: 12,
                        fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.05em'
                      }}>
                        {plan.badge}
                      </span>
                    )}
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', minHeight: '20px' }}>
                    {plan.description}
                  </p>
                </div>

                {/* Price Row */}
                <div style={{ marginBottom: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
                    {/* Discount original price */}
                    {!isYearly && plan.originalMonthlyPrice && (
                      <span style={{
                        fontSize: '1.4rem',
                        fontWeight: 600,
                        textDecoration: 'line-through',
                        color: 'var(--text-muted)',
                        alignSelf: 'center',
                        marginRight: 2
                      }}>
                        ${plan.originalMonthlyPrice}
                      </span>
                    )}
                    {isYearly && plan.originalYearlyPrice && (
                      <span style={{
                        fontSize: '1.4rem',
                        fontWeight: 600,
                        textDecoration: 'line-through',
                        color: 'var(--text-muted)',
                        alignSelf: 'center',
                        marginRight: 2
                      }}>
                        ${Math.round(plan.originalYearlyPrice / 12)}
                      </span>
                    )}

                    <span style={{
                      fontSize: '3rem',
                      fontWeight: 800,
                      fontFamily: 'var(--font-heading)',
                      color: 'var(--text-primary)',
                      lineHeight: 1
                    }}>
                      {isPro && <span style={{ fontSize: '1.2rem', fontWeight: 500, color: 'var(--text-muted)', marginRight: 4, verticalAlign: 'middle' }}>From</span>}
                      {price === 0 ? '$0' : `$${isYearly ? Math.round(price / 12) : price}`}
                    </span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginLeft: 2 }}>
                      USD / month
                    </span>
                  </div>
                  {isYearly && price > 0 && (
                    <div style={{
                      fontSize: '0.78rem', color: '#22c55e', marginTop: 6,
                      fontWeight: 600
                    }}>
                      Billed as ${price}/year
                    </div>
                  )}
                </div>

                {/* CTA Button */}
                <button
                  onClick={() => {
                    if (plan.id === 'enterprise' || plan.id === 'team') {
                      window.location.href = 'mailto:routrvaishnav@gmail.com?subject=Clipo Business Inquiry';
                    } else if (isFree) {
                      navigate(isAuthenticated ? '/chat' : '/register');
                    } else {
                      navigate(isAuthenticated ? '/chat' : '/register');
                    }
                  }}
                  style={{
                    width: '100%',
                    padding: '12px 24px',
                    borderRadius: 999, // Pill style button matching mockup
                    border: isFree ? '1px solid var(--border-glass)' : 'none',
                    background: isFree 
                      ? 'transparent'
                      : isPlus
                        ? '#0072f5' // Blue primary color matching mockup
                        : 'var(--text-primary)', // Black/White solid pill
                    color: isFree
                      ? 'var(--text-primary)'
                      : isPlus
                        ? 'var(--text-primary)'
                        : 'var(--bg-primary)',
                    fontWeight: 600,
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    marginBottom: 32,
                    fontFamily: 'var(--font-body)'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.opacity = '0.9';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.opacity = '1';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  {isFree ? 'Your current plan' : plan.cta}
                </button>

                {/* Features List */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {plan.features.map((feat, j) => {
                      const FeatIcon = feat.icon || Check;
                      return (
                        <div key={j} style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 12
                        }}>
                          <div style={{
                            marginTop: 2,
                            color: 'var(--text-primary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}>
                            <FeatIcon size={16} strokeWidth={2.5} />
                          </div>
                          <span style={{
                            fontSize: '0.88rem',
                            color: 'var(--text-primary)',
                            lineHeight: 1.4,
                            fontWeight: 500
                          }}>
                            {feat.text}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Why Upgrade Section */}
      <section style={{ padding: '80px 24px', maxWidth: 1100, margin: '0 auto', width: '100%' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 48 }}
        >
          <h2 style={{
            fontFamily: 'var(--font-heading)', fontSize: 'clamp(1.5rem, 3vw, 2.2rem)',
            fontWeight: 800, marginBottom: 12
          }}>
            Why <span style={{
              background: 'linear-gradient(135deg, #f59e0b, #ec4899)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
            }}>Upgrade?</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: 500, margin: '0 auto' }}>
            Unlock frontier models and real-time tools that take your productivity to the next level.
          </p>
        </motion.div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 20
        }}>
          {HIGHLIGHTS.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              style={{
                padding: '28px 24px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-glass)',
                borderRadius: 20,
                transition: 'all 0.3s'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'var(--border-glass)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: 'rgba(245,158,11,0.1)',
                border: '1px solid rgba(245,158,11,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: 16
              }}>
                <Icon size={20} color="#f59e0b" />
              </div>
              <h3 style={{
                fontFamily: 'var(--font-heading)', fontSize: '1.1rem',
                fontWeight: 700, marginBottom: 8
              }}>
                {title}
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.6 }}>
                {desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section style={{ padding: '60px 24px 80px', maxWidth: 740, margin: '0 auto', width: '100%' }}>
        <h2 style={{
          fontFamily: 'var(--font-heading)',
          fontSize: 'clamp(1.5rem, 3vw, 2rem)',
          fontWeight: 800, textAlign: 'center', marginBottom: 8
        }}>
          Billing <span style={{
            background: 'linear-gradient(135deg, #f59e0b, #ec4899)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
          }}>FAQ</span>
        </h2>
        <p style={{
          color: 'var(--text-muted)', textAlign: 'center',
          fontSize: '1rem', marginBottom: 40
        }}>
          Common questions about plans & billing.
        </p>

        <div>
          {FAQS.map((faq, i) => (
            <motion.div
              key={i}
              className="faq-item"
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-glass)',
                borderRadius: 14,
                marginBottom: 10,
                overflow: 'hidden'
              }}
            >
              <div
                className="faq-q"
                onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                style={{
                  padding: '16px 20px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  color: 'var(--text-primary)',
                  transition: 'background 0.2s'
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <HelpCircle size={16} color="#f59e0b" />
                  {faq.q}
                </span>
                <motion.div
                  animate={{ rotate: activeFaq === i ? 180 : 0 }}
                  transition={{ duration: 0.25 }}
                  style={{ color: 'var(--text-muted)', flexShrink: 0 }}
                >
                  <ChevronDown size={18} />
                </motion.div>
              </div>
              <AnimatePresence>
                {activeFaq === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                  >
                    <div style={{
                      padding: '0 20px 18px',
                      color: 'var(--text-secondary)',
                      fontSize: '0.9rem',
                      lineHeight: 1.7
                    }}>
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section style={{ padding: '0 24px 100px', textAlign: 'center' }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          style={{
            maxWidth: 580, margin: '0 auto',
            background: 'linear-gradient(135deg, rgba(245,158,11,0.08), rgba(236,72,153,0.08))',
            border: '1px solid rgba(245,158,11,0.2)',
            borderRadius: 24, padding: '52px 36px',
            position: 'relative', overflow: 'hidden'
          }}
        >
          {/* Decorative glow */}
          <div style={{
            position: 'absolute', top: -40, right: -40,
            width: 160, height: 160,
            background: 'radial-gradient(circle, rgba(245,158,11,0.12) 0%, transparent 70%)',
            pointerEvents: 'none'
          }} />

          <div style={{ fontSize: '2.5rem', marginBottom: 16 }}>🚀</div>
          <h2 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'clamp(1.4rem, 3vw, 1.8rem)',
            fontWeight: 800, marginBottom: 12
          }}>
            Ready to Learn Without Limits?
          </h2>
          <p style={{
            color: 'var(--text-muted)', marginBottom: 28,
            maxWidth: 400, margin: '0 auto 28px', lineHeight: 1.6
          }}>
            {isAuthenticated
              ? 'Upgrade your plan and unlock the full power of Clipo AI.'
              : 'Join thousands of students already using Clipo AI to learn smarter.'}
          </p>
          <button
            onClick={() => navigate(isAuthenticated ? '/chat' : '/register')}
            className="btn btn-primary"
            style={{
              padding: '14px 32px', fontSize: '1rem',
              background: 'linear-gradient(135deg, #f59e0b, #ec4899)',
              border: 'none', color: 'var(--text-primary)',
              boxShadow: '0 4px 20px rgba(245,158,11,0.3)'
            }}
          >
            {isAuthenticated ? 'Explore Pro Features' : 'Start Free Today'}
            <Sparkles size={16} />
          </button>
        </motion.div>
      </section>

      <Footer />

      {/* Mobile styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media (max-width: 768px) {
          .subscription-cards-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}} />
    </div>
  );
}
