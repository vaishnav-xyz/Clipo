import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Rocket, Sparkles, Cpu, Shield, 
  MessageSquare, Image as ImageIcon, 
  Zap, Lightbulb, CheckCircle2, 
  ChevronRight, ArrowRight, BookOpen,
  Keyboard, Settings, Globe, Mic, Search,
  FileText, Share2, History, LayoutDashboard,
  Code, HelpCircle, Terminal, User
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import './DocsPage.css';

export default function DocsPage() {
  const [activeSection, setActiveSection] = useState('welcome');

  useEffect(() => {
    const handleScroll = () => {
      const sections = [
        'welcome', 'quickstart', 'auth', 
        'modes', 'web-search', 'attachments', 'voice',
        'dashboard', 'share', 'subscriptions', 'shortcuts',
        'api', 'support'
      ];
      
      const scrollPosition = window.scrollY + 200;
      
      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Run immediately
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItemClass = (id) => `docs-nav-item ${activeSection === id ? 'active' : ''}`;

  return (
    <div style={{ background: 'transparent', minHeight: '100vh' }}>
      <SEO 
        title="Documentation - Mastering Clipo AI" 
        description="The ultimate guide to using Clipo AI for education, coding, and general assistance. Learn about tutoring modes, web search, files upload, subscriptions, and developer APIs." 
      />
      <Navbar />
      
      <div className="docs-layout">
        {/* Sidebar Navigation */}
        <aside className="docs-sidebar">
          <div className="docs-nav-group">
            <div className="docs-nav-label">Getting Started</div>
            <a href="#welcome" className={navItemClass('welcome')}>Welcome to Clipo</a>
            <a href="#quickstart" className={navItemClass('quickstart')}>Quickstart Guide</a>
            <a href="#auth" className={navItemClass('auth')}>Authentication</a>
          </div>

          <div className="docs-nav-group">
            <div className="docs-nav-label">AI Capabilities</div>
            <a href="#modes" className={navItemClass('modes')}>Tutoring Modes</a>
            <a href="#web-search" className={navItemClass('web-search')}>Web Search & Sources</a>
            <a href="#attachments" className={navItemClass('attachments')}>Vision & Files</a>
            <a href="#voice" className={navItemClass('voice')}>Voice Dictation</a>
          </div>

          <div className="docs-nav-group">
            <div className="docs-nav-label">Core Features</div>
            <a href="#dashboard" className={navItemClass('dashboard')}>Dashboard & History</a>
            <a href="#share" className={navItemClass('share')}>Shared Chat Logs</a>
            <a href="#subscriptions" className={navItemClass('subscriptions')}>Subscription Plans</a>
            <a href="#shortcuts" className={navItemClass('shortcuts')}>Keyboard Shortcuts</a>
          </div>

          <div className="docs-nav-group">
            <div className="docs-nav-label">Developer Portal</div>
            <a href="#api" className={navItemClass('api')}>Developer API Keys</a>
            <a href="#support" className={navItemClass('support')}>Troubleshooting</a>
          </div>
        </aside>

        {/* Main Content */}
        <main className="docs-main">
          <article className="docs-article">
            
            {/* Header */}
            <header className="docs-header">
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                <h1 style={{ fontSize: '3.5rem', fontWeight: 900, color: 'var(--text-primary)', marginBottom: '16px', letterSpacing: '-0.04em' }}>
                  Documentation
                </h1>
                <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  Master the ultimate AI answer engine designed for deep reasoning, real-time research, and developer productivity.
                </p>
              </motion.div>
            </header>

            {/* Welcome Section */}
            <section id="welcome" className="docs-section">
              <h2><Rocket size={28} /> Welcome to Clipo</h2>
              <div className="docs-text">
                <p>
                  Clipo AI is a state-of-the-art artificial intelligence assistant platform created by <strong>Vaishnav Verma</strong>. It is custom-built to bridge the gap between heavy-duty reasoning models and student/developer workflows. Clipo empowers users through optimized prompt contexts, real-time web lookup integration, speech-to-text dictation, and visual analysis.
                </p>
                <div className="docs-pro-tip">
                  <div className="docs-tip-header">
                    <Sparkles size={16} /> Created with Purpose
                  </div>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: '#10b981' }}>
                    Clipo does not just output paragraphs. It tailors its entire response formatting, layout, and voice based on your chosen subject mode to ensure academic integrity and maximum productivity.
                  </p>
                </div>
              </div>
            </section>

            {/* Quickstart Section */}
            <section id="quickstart" className="docs-section">
              <h2><CheckCircle2 size={28} /> Quickstart Guide</h2>
              <p className="docs-text">Get up and running with Clipo in under 60 seconds.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 24 }}>
                <div style={{ padding: 20, background: 'var(--bg-card)', borderRadius: 16, border: '1px solid var(--border-glass)' }}>
                  <div style={{ fontWeight: 700, marginBottom: 8, color: 'var(--text-primary)' }}>1. Select Your Target Mode</div>
                  <p style={{ fontSize: '0.9rem', margin: 0 }}>Choose either <strong>General</strong> or <strong>Educational</strong> mode from the subject dropdown at the top of the chat page. This instantly switches system instructions.</p>
                </div>
                <div style={{ padding: 20, background: 'var(--bg-card)', borderRadius: 16, border: '1px solid var(--border-glass)' }}>
                  <div style={{ fontWeight: 700, marginBottom: 8, color: 'var(--text-primary)' }}>2. Send an Inquiry</div>
                  <p style={{ fontSize: '0.9rem', margin: 0 }}>Type your query into the input field at the bottom. Use <kbd className="docs-kbd">Shift</kbd> + <kbd className="docs-kbd">Enter</kbd> to insert line breaks, or hit the microphone icon to dictate verbally.</p>
                </div>
                <div style={{ padding: 20, background: 'var(--bg-card)', borderRadius: 16, border: '1px solid var(--border-glass)' }}>
                  <div style={{ fontWeight: 700, marginBottom: 8, color: 'var(--text-primary)' }}>3. Manage Your Sessions</div>
                  <p style={{ fontSize: '0.9rem', margin: 0 }}>All chats auto-save. Use the sidebar on the left to rename or delete conversations, search history logs, or switch between chat rooms.</p>
                </div>
              </div>
            </section>

            {/* Authentication Section */}
            <section id="auth" className="docs-section">
              <h2><Shield size={28} /> Authentication</h2>
              <div className="docs-text">
                <p>
                  To keep session states, custom API settings, and billing configurations synchronized, Clipo requires secure user verification:
                </p>
                <ul>
                  <li><strong>Standard Credentials:</strong> Register or login with your email and password, protected by industry-standard salting/hashing.</li>
                  <li><strong>Google OAuth integration:</strong> Access Clipo with a single click using secure Google Identity credentials.</li>
                  <li><strong>JWT State Management:</strong> Tokenized credentials are stored locally to maintain active session states across browser restarts.</li>
                </ul>
              </div>
            </section>

            {/* Tutoring Modes Section */}
            <section id="modes" className="docs-section">
              <h2><BookOpen size={28} /> Tutoring Modes</h2>
              <p className="docs-text">
                Clipo utilizes custom-engineered instructions tailored to your workflow. You can easily switch modes to alter context rules.
              </p>
              
              <div className="docs-feature-card">
                <div className="docs-feature-icon">
                  <Cpu size={24} />
                </div>
                <div>
                  <h4 style={{ color: 'var(--text-primary)', fontWeight: 700, marginBottom: 8 }}>General Assistance Mode</h4>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                    Optimized for rapid factual inquiries, translation, direct technical documentation, and expert coding. Under General Mode, the AI skips conversational pleasantries (like "Of course!"), provides answers in 1–3 sentences for simple questions, highlights critical concepts in bold, and structures lists as clean bullets.
                  </p>
                </div>
              </div>

              <div className="docs-feature-card">
                <div className="docs-feature-icon">
                  <Sparkles size={24} />
                </div>
                <div>
                  <h4 style={{ color: 'var(--text-primary)', fontWeight: 700, marginBottom: 8 }}>Educational Tutor Mode</h4>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                    Built specifically for academic support. Rather than providing outright answers to homework queries, the tutor guides you step-by-step using the Socratic method, illustrates theories through real-world analogies, incorporates worked examples, and renders math/science equations using strict LaTeX math rules.
                  </p>
                </div>
              </div>
            </section>

            {/* Web Search Section */}
            <section id="web-search" className="docs-section">
              <h2><Search size={28} /> Web Search & Sources</h2>
              <div className="docs-text">
                <p>
                  No more outdated knowledge. Clipo is integrated with live web search to execute real-time internet searches. When your inquiry demands recent or factual knowledge, Clipo automatically:
                </p>
                <ol style={{ fontSize: '0.9rem', margin: '16px 0 24px 20px', lineHeight: 1.7 }}>
                  <li>Performs web queries behind the scenes.</li>
                  <li>Extracts highly-rated citations and adds them to the context buffer.</li>
                  <li>Renders source favicons directly underneath the AI response in a interactive pill.</li>
                  <li>Opens a detailed research side drawer containing title summaries, target urls, and extracted snippets when clicked.</li>
                </ol>
                <div className="docs-pro-tip">
                  <div className="docs-tip-header">
                    <Globe size={16} /> Verifiable Citations
                  </div>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: '#10b981' }}>
                    Clipo uses a strict zero-hallucination instruction set. All external facts include clickable citation markers matching source URLs precisely.
                  </p>
                </div>
              </div>
            </section>

            {/* Attachments Section */}
            <section id="attachments" className="docs-section">
              <h2><ImageIcon size={28} /> Vision & File Uploads</h2>
              <div className="docs-text">
                <p>
                  Need assistance on an image diagram, screenshot, dataset, or source file? Clipo allows you to attach assets directly to the context:
                </p>
                <ul>
                  <li><strong>Vision Processing:</strong> Click the image icon (or paste/drag a file) to upload JPG, PNG, GIF, or WEBP files under 5MB. Perfect for mathematical expressions, geometry problems, and slide diagrams.</li>
                  <li><strong>Text & Data Parsing:</strong> Upload documents like `.txt`, `.csv`, `.md`, `.js`, `.py`, or `.json` (max 5MB). The content gets loaded inside a clean code container within the chat stream.</li>
                </ul>
              </div>
            </section>

            {/* Voice Dictation Section */}
            <section id="voice" className="docs-section">
              <h2><Mic size={28} /> Voice Dictation</h2>
              <div className="docs-text">
                <p>
                  Accelerate your communication via integrated voice-to-text. Powered by the browser-native Web Speech API, clicking the mic button triggers real-time dictation:
                </p>
                <ul>
                  <li>Transcribes speech on-the-fly and inserts it directly at your current input cursor position.</li>
                  <li>Features an active pulsing animation in the chat bar to indicate recording state.</li>
                  <li>Offers full hands-free query writing (simply speak, review, and click Enter).</li>
                </ul>
              </div>
            </section>

            {/* Dashboard Section */}
            <section id="dashboard" className="docs-section">
              <h2><LayoutDashboard size={28} /> Dashboard & History</h2>
              <div className="docs-text">
                <p>
                  Keep your workspace organized and track your query activity:
                </p>
                <ul>
                  <li><strong>Stats Dashboard:</strong> Visit the dashboard to view real-time calculations of your total chat sessions, lifetime message counts, and account registration date.</li>
                  <li><strong>Lazy-Loaded History:</strong> Clipo utilizes pagination in the sidebar. Scroll down to lazy-load older sessions dynamically without cluttering the initial load.</li>
                  <li><strong>Session Actions:</strong> Double-click or click the action icons to rename conversation titles or permanently delete them from the database.</li>
                </ul>
              </div>
            </section>

            {/* Shared Chat Logs Section */}
            <section id="share" className="docs-section">
              <h2><Share2 size={28} /> Shared Chat Logs</h2>
              <div className="docs-text">
                <p>
                  Need to share a brilliant explanation, code snippet, or tutor response with friends or colleagues?
                </p>
                <ol style={{ fontSize: '0.9rem', margin: '16px 0 24px 20px', lineHeight: 1.7 }}>
                  <li>Click the **Share** button on the top right of your active session.</li>
                  <li>Clipo's backend generates a secure, randomized public sharing ID (e.g. `/share/8f742c0c3`).</li>
                  <li>The link is automatically copied to your clipboard. Anyone with the URL can view the static conversation log without logging in.</li>
                </ol>
              </div>
            </section>

            {/* Subscriptions Section */}
            <section id="subscriptions" className="docs-section">
              <h2><Settings size={28} /> Subscription Pricing Plans</h2>
              <p className="docs-text">
                Clipo offers tiers tailored for individual students up to enterprise-level organizations.
              </p>
              
              <div className="docs-table-wrapper">
                <table className="docs-table">
                  <thead>
                    <tr>
                      <th>Plan</th>
                      <th>Price</th>
                      <th>Message Limit</th>
                      <th>Key Capabilities</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Free</strong></td>
                      <td>$0</td>
                      <td>50 daily messages</td>
                      <td>Core models, 7-day history, basic file parsing.</td>
                    </tr>
                    <tr>
                      <td><strong>Go</strong></td>
                      <td>$5 / mo</td>
                      <td>200 daily messages</td>
                      <td>Core models, 30-day history, voice typing input support.</td>
                    </tr>
                    <tr>
                      <td><strong>Plus</strong></td>
                      <td>$20 / mo</td>
                      <td>Unlimited</td>
                      <td>Advanced models (GPT-4o & Claude), Real-time Web Search, image uploads (Vision), unlimited history.</td>
                    </tr>
                    <tr>
                      <td><strong>Pro</strong></td>
                      <td>$120 / mo</td>
                      <td>Unlimited</td>
                      <td> Reasoning models (o1), fastest query speeds, export chats to PDF/Markdown, developer API credentials.</td>
                    </tr>
                    <tr>
                      <td><strong>Team</strong></td>
                      <td>$25 / mo</td>
                      <td>Unlimited</td>
                      <td>Shared folder workspaces, team administration logs, collaborative session tools.</td>
                    </tr>
                    <tr>
                      <td><strong>Enterprise</strong></td>
                      <td>Custom</td>
                      <td>Unlimited</td>
                      <td>Custom model fine-tuning, private knowledge bases, custom SLAs, webhooks.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* Shortcuts Section */}
            <section id="shortcuts" className="docs-section">
              <h2><Keyboard size={28} /> Keyboard Shortcuts</h2>
              <p className="docs-text">Navigate Clipo like a pro with these time-saving shortcuts.</p>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginTop: '24px' }}>
                <div style={{ padding: '16px', background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 800, marginBottom: 4 }}>SUBMIT PROMPT</div>
                  <div><kbd className="docs-kbd">Enter</kbd></div>
                </div>
                <div style={{ padding: '16px', background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 800, marginBottom: 4 }}>NEW LINE</div>
                  <div><kbd className="docs-kbd">Shift</kbd> + <kbd className="docs-kbd">Enter</kbd></div>
                </div>
                <div style={{ padding: '16px', background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 800, marginBottom: 4 }}>NEW CHAT SESSION</div>
                  <div><kbd className="docs-kbd">Ctrl</kbd> + <kbd className="docs-kbd">K</kbd></div>
                </div>
                <div style={{ padding: '16px', background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 800, marginBottom: 4 }}>TOGGLE SIDEBAR</div>
                  <div><kbd className="docs-kbd">Ctrl</kbd> + <kbd className="docs-kbd">\</kbd></div>
                </div>
              </div>
            </section>

            {/* Developer API Section */}
            <section id="api" className="docs-section">
              <h2><Code size={28} /> Developer API Integration</h2>
              <div className="docs-text">
                <p>
                  Pro and Enterprise tier users can integrate Clipo's intelligence directly into external scripts and tools. You can use your active session JWT token to make direct streaming API requests.
                </p>

                <div style={{ margin: '20px 0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <span className="docs-endpoint-tag post">POST</span>
                    <code style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>/api/chat/stream</code>
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    Proxies streaming prompt tokens directly from chosen AI modules. Web searches will be automatically completed if needed.
                  </p>
                </div>

                <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginTop: 24, marginBottom: 8 }}>
                  JavaScript Stream Example:
                </p>
                <div className="docs-code-block">
                  <span style={{ color: '#ff7b72' }}>const</span> response = <span style={{ color: '#ff7b72' }}>await</span> <span style={{ color: '#d73a49' }}>fetch</span>(<span style={{ color: '#a5d6ff' }}>'http://localhost:5000/api/chat/stream'</span>, &#123;<br/>
                  &nbsp;&nbsp;method: <span style={{ color: '#a5d6ff' }}>'POST'</span>,<br/>
                  &nbsp;&nbsp;headers: &#123;<br/>
                  &nbsp;&nbsp;&nbsp;&nbsp;<span style={{ color: '#a5d6ff' }}>'Content-Type'</span>: <span style={{ color: '#a5d6ff' }}>'application/json'</span>,<br/>
                  &nbsp;&nbsp;&nbsp;&nbsp;<span style={{ color: '#a5d6ff' }}>'Authorization'</span>: <span style={{ color: '#a5d6ff' }}>'Bearer YOUR_SESSION_JWT_TOKEN'</span><br/>
                  &nbsp;&nbsp;&#125;,<br/>
                  &nbsp;&nbsp;body: JSON.<span style={{ color: '#d73a49' }}>stringify</span>(&#123;<br/>
                  &nbsp;&nbsp;&nbsp;&nbsp;messages: [<br/>
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&#123; role: <span style={{ color: '#a5d6ff' }}>'user'</span>, content: <span style={{ color: '#a5d6ff' }}>'Solve: x^2 - 4 = 0'</span> &#125;<br/>
                  &nbsp;&nbsp;&nbsp;&nbsp;],<br/>
                  &nbsp;&nbsp;&nbsp;&nbsp;subject: <span style={{ color: '#a5d6ff' }}>'Educational'</span><br/>
                  &nbsp;&nbsp;&#125;)<br/>
                  &#125;);<br/><br/>
                  <span style={{ color: '#ff7b72' }}>const</span> reader = response.body.<span style={{ color: '#d73a49' }}>getReader</span>();<br/>
                  <span style={{ color: '#ff7b72' }}>const</span> decoder = <span style={{ color: '#ff7b72' }}>new</span> <span style={{ color: '#79c0ff' }}>TextDecoder</span>();<br/><br/>
                  <span style={{ color: '#ff7b72' }}>while</span> (<span style={{ color: '#79c0ff' }}>true</span>) &#123;<br/>
                  &nbsp;&nbsp;<span style={{ color: '#ff7b72' }}>const</span> &#123; done, value &#125; = <span style={{ color: '#ff7b72' }}>await</span> reader.<span style={{ color: '#d73a49' }}>read</span>();<br/>
                  &nbsp;&nbsp;<span style={{ color: '#ff7b72' }}>if</span> (done) <span style={{ color: '#ff7b72' }}>break</span>;<br/>
                  &nbsp;&nbsp;console.<span style={{ color: '#d73a49' }}>log</span>(decoder.<span style={{ color: '#d73a49' }}>decode</span>(value)); <span style={{ color: '#8b949e' }}>// Handle stream lines</span><br/>
                  &#125;
                </div>
              </div>
            </section>

            {/* Troubleshooting & Support Section */}
            <section id="support" className="docs-section">
              <h2><HelpCircle size={28} /> Troubleshooting & Support</h2>
              <div className="docs-text">
                <p>
                  Stuck or experiencing strange behavior? Here are typical questions and immediate solutions:
                </p>
                <ul style={{ fontSize: '0.95rem', display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <li><strong>My file uploads are failing:</strong> Make sure the image or file is under 5MB. If you are uploading code/data spreadsheets, verify the files are raw text formatted (e.g. `.txt`, `.csv`, `.md`, `.json`, etc.).</li>
                  <li><strong>The voice recording doesn't capture:</strong> Ensure you gave browser permission for microphone access. Note that Web Speech APIs work natively in standard modern browsers like Chrome, Edge, and Safari.</li>
                  <li><strong>LaTeX mathematical layouts look raw:</strong> Verify that equations are formatted with standard Socratic separators: inline formulas surrounded by single `$`, and block layouts with double `$$`.</li>
                  <li><strong>Failed to sync chat history:</strong> Ensure your user session token has not expired. Log out of Clipo from the Dashboard and log back in to clear caches.</li>
                </ul>

                <p style={{ marginTop: 32 }}>
                  If you need additional developer support or custom workspace solutions, email us at <a href="mailto:routrvaishnav@gmail.com" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>routrvaishnav@gmail.com</a>.
                </p>
              </div>
            </section>

            {/* Footer Navigation */}
            <footer className="docs-footer">
              <div></div>
              <a href="/chat" className="docs-next-link">
                <span className="docs-next-label">Next Step</span>
                <span className="docs-next-title">Explore with Clipo <ArrowRight size={16} /></span>
              </a>
            </footer>

          </article>
        </main>
      </div>

      <Footer />
    </div>
  );
}
