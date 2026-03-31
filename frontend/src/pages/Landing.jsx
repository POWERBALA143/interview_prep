import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const features = [
  { icon: '📊', title: 'Aptitude Prep', desc: 'Company-specific MCQ quizzes with timer, scoring, and detailed explanations across 8+ top companies.', color: 'var(--accent-blue)', badge: '400+ Questions' },
  { icon: '🗣️', title: 'GD Simulator', desc: '5 AI bots simulate a real group discussion — Host, Supporter, Opposer, Neutral, and Evaluator.', color: 'var(--accent-purple)', badge: 'AI Powered' },
  { icon: '💼', title: 'HR Interview', desc: 'Practice with an AI interviewer. Get scored on vocabulary, grammar, confidence, and fluency.', color: 'var(--accent-cyan)', badge: 'Real-time Eval' }
];

const stats = [
  { value: '400+', label: 'Practice Questions' },
  { value: '8+', label: 'Top Companies' },
  { value: '3', label: 'Key Modules' },
  { value: 'AI', label: 'Powered Insights' }
];

const companies = ['TCS', 'Infosys', 'Wipro', 'Google', 'Amazon', 'Microsoft', 'Accenture', 'Cognizant'];

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div style={{ paddingTop: '64px' }}>
      {/* Hero */}
      <section className="hero-bg" style={{ padding: '100px 0 80px', textAlign: 'center', position: 'relative' }}>
        <div className="hero-glow" />
        <div className="hero-glow-2" />
        <div className="container animate-up">
          <div className="badge badge-purple" style={{ marginBottom: '24px', display: 'inline-flex' }}>
            🚀 AI-Powered Interview Preparation
          </div>
          <h1 className="hero-title" style={{ fontFamily: "'Outfit', sans-serif", fontSize: '4rem', fontWeight: 900, lineHeight: 1.1, marginBottom: '24px' }}>
            Ace Your Interviews<br />
            <span className="gradient-text">with AI-Powered Prep</span>
          </h1>
          <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto 40px', lineHeight: 1.7 }}>
            Master Aptitude tests, Group Discussions, and HR Interviews with intelligent AI bots that evaluate, coach, and score your performance in real-time.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-lg" onClick={() => navigate(user ? '/dashboard' : '/signup')}>
              🎯 Start Preparing Free
            </button>
            <button className="btn btn-secondary btn-lg" onClick={() => navigate('/login')}>
              👀 See Demo
            </button>
          </div>

          {/* Stats */}
          <div className="stats-grid" style={{ maxWidth: '600px', margin: '60px auto 0' }}>
            {stats.map((s) => (
              <div key={s.label} className="stat-card">
                <div className="stat-value gradient-text">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '80px 0', background: 'var(--bg-secondary)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 className="section-title">Everything You Need to <span className="gradient-text">Succeed</span></h2>
            <p className="section-subtitle">Three comprehensive modules designed by interview experts</p>
          </div>
          <div className="grid-3">
            {features.map((f) => (
              <div key={f.title} className="card" style={{ position: 'relative', overflow: 'hidden' }}>
                <div style={{ width: 56, height: 56, borderRadius: 16, background: `${f.color}22`, border: `1px solid ${f.color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, marginBottom: 16 }}>{f.icon}</div>
                <div className="badge badge-purple" style={{ marginBottom: 12 }}>{f.badge}</div>
                <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.2rem', fontWeight: 700, marginBottom: 8 }}>{f.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.7 }}>{f.desc}</p>
                <button className="btn btn-ghost btn-sm" style={{ marginTop: 16, paddingLeft: 0 }} onClick={() => navigate(user ? '/dashboard' : '/signup')}>
                  Explore →
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Companies */}
      <section style={{ padding: '80px 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 className="section-title">Practice for <span className="gradient-text">Top Companies</span></h2>
            <p className="section-subtitle">Company-specific question banks curated from real interviews</p>
          </div>
          <div className="grid-4">
            {companies.map((c) => (
              <div key={c} className="company-card" onClick={() => navigate(user ? '/aptitude' : '/signup')}>
                <div className="company-name">{c}</div>
                <div className="company-desc">100+ Questions</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding: '80px 0', background: 'var(--bg-secondary)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 className="section-title">How It <span className="gradient-text">Works</span></h2>
          </div>
          <div className="grid-3" style={{ textAlign: 'center' }}>
            {[
              { step: '01', icon: '📝', title: 'Sign Up Free', desc: 'Create your account in 30 seconds and access all modules immediately.' },
              { step: '02', icon: '🎯', title: 'Practice with AI', desc: 'Choose Aptitude, GD, or HR modules. AI evaluates every response in real-time.' },
              { step: '03', icon: '📈', title: 'Track Progress', desc: 'See detailed analytics, scores, and improvement suggestions on your dashboard.' }
            ].map((item) => (
              <div key={item.step} style={{ padding: '32px 24px' }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 16px', boxShadow: 'var(--shadow-glow)' }}>{item.icon}</div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-purple)', letterSpacing: 2, marginBottom: 8 }}>STEP {item.step}</div>
                <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.1rem', fontWeight: 700, marginBottom: 8 }}>{item.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '80px 0', textAlign: 'center', background: 'var(--gradient-hero)', position: 'relative' }}>
        <div className="hero-glow" />
        <div className="container" style={{ position: 'relative' }}>
          <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '2.5rem', fontWeight: 800, marginBottom: 16 }}>
            Ready to <span className="gradient-text">Land Your Dream Job?</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>Join thousands of candidates who've improved their interview skills.</p>
          <button className="btn btn-primary btn-lg" onClick={() => navigate(user ? '/dashboard' : '/signup')} style={{ animation: 'glow 2s ease-in-out infinite' }}>
            🚀 Start for Free
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '32px 0', borderTop: '1px solid var(--border)', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
        <div className="container">
          © 2025 InterviewPrep AI · Built with ❤️ to help you succeed
        </div>
      </footer>
    </div>
  );
}
