import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const modules = [
  { icon: '📊', title: 'Aptitude Test', desc: 'Practice company-specific MCQ questions with timer', path: '/aptitude', color: '#3b82f6', badge: '8 Companies' },
  { icon: '🗣️', title: 'GD Simulator', desc: 'Debate with 5 AI bots on real GD topics', path: '/gd', color: '#7c3aed', badge: 'AI Powered' },
  { icon: '💼', title: 'HR Interview', desc: 'Practice HR questions with real-time AI scoring', path: '/hr', color: '#06b6d4', badge: 'Voice Ready' },
  { icon: '📈', title: 'Results & Analytics', desc: 'View your scores, trends, and detailed feedback', path: '/results', color: '#10b981', badge: 'Analytics' }
];

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const progress = user?.progress || {};
  const aptScore = progress.aptitude?.score || 0;
  const gdSessions = progress.gd?.sessions || 0;
  const hrSessions = progress.hr?.sessions || 0;

  const tips = [
    'Practice at least 20 aptitude questions daily',
    'In GD, always support your points with examples',
    'Use STAR method for HR behavioral questions',
    'Improve your answer clarity and conciseness'
  ];

  return (
    <div className="page animate-fade" style={{ padding: '88px 0 40px' }}>
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 8 }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, boxShadow: 'var(--shadow-glow)' }}>
              {user?.name?.[0]?.toUpperCase() || '👤'}
            </div>
            <div>
              <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.75rem', fontWeight: 800 }}>
                Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}!</span>
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>Ready to crush your next interview?</p>
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid-4" style={{ marginBottom: 40 }}>
          {[
            { label: 'Aptitude Score', value: aptScore > 0 ? `${aptScore}%` : '—', icon: '🎯', color: '#3b82f6' },
            { label: 'GD Sessions', value: gdSessions || 0, icon: '🗣️', color: '#7c3aed' },
            { label: 'HR Sessions', value: hrSessions || 0, icon: '💼', color: '#06b6d4' },
            { label: 'Day Streak', value: '🔥 1', icon: '⚡', color: '#f59e0b' }
          ].map((s) => (
            <div key={s.label} className="card" style={{ textAlign: 'center', borderTop: `3px solid ${s.color}` }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: "'Outfit', sans-serif", color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Module Cards */}
        <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.4rem', fontWeight: 700, marginBottom: 20 }}>📚 Practice Modules</h2>
        <div className="grid-2" style={{ marginBottom: 40 }}>
          {modules.map((m) => (
            <div key={m.title} className="card" style={{ cursor: 'pointer', borderLeft: `4px solid ${m.color}`, display: 'flex', gap: 20, alignItems: 'flex-start' }} onClick={() => navigate(m.path)}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: `${m.color}22`, border: `1px solid ${m.color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>{m.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700 }}>{m.title}</h3>
                  <span className="badge badge-purple" style={{ fontSize: '0.7rem' }}>{m.badge}</span>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>{m.desc}</p>
                <button className="btn btn-sm" style={{ marginTop: 12, background: `${m.color}22`, color: m.color, border: `1px solid ${m.color}44` }}>
                  Start Practice →
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Tips */}
        <div className="card" style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.08) 0%, rgba(59,130,246,0.08) 100%)', border: '1px solid rgba(124,58,237,0.2)' }}>
          <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            💡 Daily Interview Tips
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {tips.map((tip, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, flexShrink: 0, marginTop: 2 }}>{i + 1}</div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
