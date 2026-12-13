import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import { Target, Users, Zap, ShieldCheck, Rocket, Sparkles, Star } from 'lucide-react';
import api from '../utils/api';

export default function AboutPage() {
    const [stats, setStats] = useState({ averageRating: 0, totalFeedback: 0 });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data } = await api.get('/feedback/stats');
                setStats(data);
            } catch (err) {
                console.error('Failed to fetch rating stats');
            }
        };
        fetchStats();
    }, []);

    const features = [
        {
            icon: <Zap size={24} />,
            title: "Fast & Precise",
            desc: "Get instant answers, cited research, and deep explanations powered by frontier AI models."
        },
        {
            icon: <ShieldCheck size={24} />,
            title: "Trusted Intelligence",
            desc: "A safe, transparent workspace designed to foster deep understanding and productivity."
        },
        {
            icon: <Target size={24} />,
            title: "Personalized",
            desc: "Adaptive intelligence that tailors responses to your specific goals and workflows."
        }
    ];

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
            <SEO
                title="About Us"
                description="Discover the mission behind Clipo AI. We are dedicated to empowering everyone with instant, truthful, and intelligent AI capabilities."
            />
            <Navbar />

            <main style={{ flex: 1, paddingTop: '140px', paddingBottom: '80px' }}>
                <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 24px' }}>

                    {/* Hero Section */}
                    <motion.section
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        style={{ textAlign: 'center', marginBottom: '80px' }}
                    >
                        <div className="badge" style={{ background: 'rgba(255, 255, 255, 0.05)', color: 'rgba(255, 255, 255, 0.9)', marginBottom: '16px', border: '1px solid rgba(255, 255, 255, 0.1)', padding: '6px 14px', borderRadius: 999, display: 'inline-flex', alignItems: 'center' }}>
                            <Sparkles size={14} style={{ marginRight: 6 }} /> Our Mission
                        </div>
                        <h1 style={{ fontSize: 'clamp(2.5rem, 8vw, 4rem)', fontWeight: 800, marginBottom: '24px', lineHeight: 1.1, letterSpacing: '-0.03em' }}>
                            About <span style={{ background: 'linear-gradient(135deg, #ffffff 0%, #a1a1aa 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Clipo AI</span>
                        </h1>
                        <p style={{ fontSize: '1.25rem', color: 'rgba(255, 255, 255, 0.65)', maxWidth: '700px', margin: '0 auto', lineHeight: 1.6 }}>
                            Clipo AI is an intelligent conversational answer engine and assistant designed to make knowledge discovery, complex reasoning, and creation intuitive, fast, and accessible to everyone.
                        </p>
                    </motion.section>

                    {/* Core Values / Features */}
                    <section className="about-features-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '100px' }}>
                        {features.map((f, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: i * 0.1 }}
                                className="glass-card"
                                style={{ padding: '32px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.07)', borderRadius: 20, backdropFilter: 'blur(10px)' }}
                            >
                                <div style={{
                                    width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.05)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px',
                                    color: '#ffffff', border: '1px solid rgba(255, 255, 255, 0.1)'
                                }}>
                                    {f.icon}
                                </div>
                                <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '12px', color: '#ffffff' }}>{f.title}</h3>
                                <p style={{ color: 'rgba(255, 255, 255, 0.65)', lineHeight: 1.6 }}>{f.desc}</p>
                            </motion.div>
                        ))}
                    </section>

                    {/* Our Story / Vision */}
                    <motion.section
                        className="about-vision-card"
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                        style={{
                            background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.08)',
                            borderRadius: '24px', padding: '60px 40px', position: 'relative', overflow: 'hidden', backdropFilter: 'blur(12px)'
                        }}
                    >
                        <div style={{ position: 'relative', zIndex: 2, maxWidth: '800px' }}>
                            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '24px', letterSpacing: '-0.02em' }}>Our <span style={{ background: 'linear-gradient(135deg, #ffffff 0%, #a1a1aa 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Vision</span></h2>
                            <p style={{ fontSize: '1.1rem', color: 'rgba(255, 255, 255, 0.65)', marginBottom: '20px', lineHeight: 1.8 }}>
                                We believe that every thinker, creator, and researcher deserves instantaneous access to frontier intelligence. Traditional search engines drown users in unhelpful links and noisy advertisements.
                            </p>
                            <p style={{ fontSize: '1.1rem', color: 'rgba(255, 255, 255, 0.65)', lineHeight: 1.8 }}>
                                Clipo was built from first principles: a pure, distraction-free conversational answer engine powered by multimodal frontier reasoning, real-time web verification, and sub-second latency. We empower thinkers worldwide to explore anything, write better code, and build the future.
                            </p>
                        </div>

                        {/* Decal / Decoration */}
                        <div style={{
                            position: 'absolute', right: '-40px', bottom: '-40px', opacity: 0.03, transform: 'rotate(-15deg)', pointerEvents: 'none'
                        }}>
                            <Rocket size={300} color="#ffffff" />
                        </div>
                    </motion.section>

                    {/* Feedback/Ratings Section */}
                    <div style={{ marginTop: '80px', textAlign: 'center' }}>
                        <div className="about-rating-card" style={{ display: 'inline-flex', alignItems: 'center', gap: 12, padding: '16px 32px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-glass)', borderRadius: '20px', backdropFilter: 'blur(10px)' }}>
                            <div style={{ textAlign: 'left' }}>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 4 }}>User Satisfaction</div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <span style={{ fontSize: '2rem', fontWeight: 800 }}>{stats.averageRating}</span>
                                    <div style={{ display: 'flex', gap: 2 }}>
                                        {[1, 2, 3, 4, 5].map(s => (
                                            <Star key={s} size={16} fill={s <= Math.round(stats.averageRating) ? '#f59e0b' : 'none'} color={s <= Math.round(stats.averageRating) ? '#f59e0b' : 'rgba(255,255,255,0.2)'} />
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div style={{ width: '1px', height: '40px', background: 'var(--border-glass)', margin: '0 8px' }} />
                            <div style={{ textAlign: 'left' }}>
                                <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{stats.totalFeedback}+</div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Reviews</div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
