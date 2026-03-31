import { useState, useRef, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const BOT_COLORS = {
  host: { color: '#f59e0b', label: '🎙️ Host', bg: 'rgba(245,158,11,0.1)' },
  support: { color: '#10b981', label: '👍 Support Bot', bg: 'rgba(16,185,129,0.1)' },
  oppose: { color: '#ef4444', label: '🤺 Oppose Bot', bg: 'rgba(239,68,68,0.1)' },
  neutral: { color: '#06b6d4', label: '⚖️ Neutral Bot', bg: 'rgba(6,182,212,0.1)' },
  evaluator: { color: '#7c3aed', label: '📊 Evaluator', bg: 'rgba(124,58,237,0.1)' }
};

const GD_TOPICS = [
  'Is Artificial Intelligence replacing human jobs?',
  'Social media: A boon or a bane?',
  'Should college education be free?',
  'Work from home vs. office culture',
  'Climate change: Individual vs. corporate responsibility',
  'Digital payments replacing cash: Is India ready?',
  'Brain drain from developing countries',
  'Is online education as effective as traditional education?'
];

export default function GDSimulator() {
  const [view, setView] = useState('setup'); // 'setup' | 'chat' | 'result'
  const [selectedTopic, setSelectedTopic] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [botsTyping, setBotsTyping] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const chatEndRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const startGD = async () => {
    const topic = customTopic.trim() || selectedTopic;
    if (!topic) return toast.error('Please select or enter a topic');
    setLoading(true);
    try {
      const res = await api.post('/gd/start-gd', { topic });
      setSessionId(res.data.sessionId);
      setMessages([{ role: 'host', message: res.data.hostMessage, timestamp: new Date() }]);
      setView('chat');
    } catch (err) {
      toast.error('Failed to start GD session');
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    const msg = input.trim();
    if (!msg || botsTyping) return;
    setInput('');
    const userMsg = { role: 'user', message: msg, timestamp: new Date() };
    setMessages(p => [...p, userMsg]);
    setBotsTyping(true);

    try {
      const topic = customTopic.trim() || selectedTopic;
      const res = await api.post('/gd/gd-response', {
        sessionId, userMessage: msg, topic,
        conversationHistory: [...messages, userMsg].map(m => ({ role: m.role, message: m.message }))
      });

      const { botResponses } = res.data;
      const botOrder = ['support', 'oppose', 'neutral', 'host'];
      const newMsgs = botOrder.filter(b => botResponses[b]).map(b => ({ role: b, message: botResponses[b], timestamp: new Date() }));

      // Stagger bot messages
      for (let i = 0; i < newMsgs.length; i++) {
        await new Promise(r => setTimeout(r, 600 * i));
        setMessages(p => [...p, newMsgs[i]]);
      }
    } catch (err) {
      toast.error('Error getting bot responses');
    } finally {
      setBotsTyping(false);
    }
  };

  const endGD = async () => {
    setLoading(true);
    try {
      const topic = customTopic.trim() || selectedTopic;
      const res = await api.post('/gd/gd-evaluation', {
        sessionId,
        topic,
        conversationHistory: messages.map(m => ({ role: m.role, message: m.message }))
      });
      setEvaluation(res.data.evaluation);
      setView('result');
    } catch (err) {
      toast.error('Failed to evaluate session');
      setView('result');
    } finally {
      setLoading(false);
    }
  };

  const MetricBar = ({ label, value }) => (
    <div className="metric-row" style={{ marginBottom: 12 }}>
      <span className="metric-label">{label}</span>
      <div style={{ flex: 1 }} className="progress-bar">
        <div className="progress-fill" style={{ width: `${(value / 10) * 100}%` }} />
      </div>
      <span className="metric-score" style={{ color: value >= 7 ? '#10b981' : value >= 5 ? '#f59e0b' : '#ef4444' }}>{value}/10</span>
    </div>
  );

  if (view === 'setup') return (
    <div className="page animate-fade" style={{ padding: '88px 0 40px' }}>
      <div className="container" style={{ maxWidth: 760 }}>
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '2rem', fontWeight: 800, marginBottom: 8 }}>
            🗣️ GD <span className="gradient-text">Simulator</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Practice group discussions with 5 intelligent AI bots that respond, challenge, and evaluate you in real-time.</p>
        </div>

        {/* Bot Info */}
        <div className="grid-2" style={{ marginBottom: 32 }}>
          {Object.entries(BOT_COLORS).map(([key, bot]) => (
            <div key={key} className="card" style={{ display: 'flex', gap: 12, alignItems: 'center', borderLeft: `3px solid ${bot.color}` }}>
              <div style={{ fontSize: '1.5rem' }}>{bot.label.split(' ')[0]}</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.875rem', color: bot.color }}>{bot.label.split(' ').slice(1).join(' ')}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {key === 'host' ? 'Introduces topic & moderates' : key === 'support' ? 'Agrees with your view' : key === 'oppose' ? 'Challenges your arguments' : key === 'neutral' ? 'Provides balanced perspective' : 'Analyzes & scores your responses'}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Topic Selection */}
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Choose a Topic</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
            {GD_TOPICS.map(t => (
              <button key={t} className="option-btn" style={{ borderColor: selectedTopic === t ? 'var(--accent-purple)' : 'var(--border)', background: selectedTopic === t ? 'rgba(124,58,237,0.1)' : '' }} onClick={() => { setSelectedTopic(t); setCustomTopic(''); }}>
                <span style={{ fontSize: '0.9rem' }}>{t}</span>
              </button>
            ))}
          </div>
          <div className="form-group">
            <label className="form-label">Or Enter Custom Topic</label>
            <input className="form-input" placeholder="Type your own GD topic..." value={customTopic} onChange={e => { setCustomTopic(e.target.value); setSelectedTopic(''); }} />
          </div>
        </div>

        <button className="btn btn-primary btn-lg" onClick={startGD} disabled={loading || (!selectedTopic && !customTopic.trim())} style={{ width: '100%', justifyContent: 'center' }}>
          {loading ? '⏳ Starting...' : '🚀 Start Group Discussion'}
        </button>
      </div>
    </div>
  );

  if (view === 'chat') return (
    <div className="page" style={{ padding: '64px 0 0', display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* Header */}
      <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)', background: 'rgba(10,10,15,0.9)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '1rem' }}>🗣️ Group Discussion</h2>
          <p style={{ color: 'var(--accent-purple)', fontSize: '0.8rem', marginTop: 2 }}>{customTopic || selectedTopic}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {botsTyping && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 4 }}>Bots responding<span className="loading-dots"><span>.</span><span>.</span><span>.</span></span></span>}
          <button className="btn btn-danger btn-sm" onClick={endGD} disabled={loading}>
            {loading ? '⏳' : '🏁 End & Evaluate'}
          </button>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', background: 'var(--bg-secondary)' }}>
        <div className="chat-container">
          {messages.map((m, i) => (
            <div key={i} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '75%', animation: 'slideUp 0.3s ease' }}>
              {m.role !== 'user' && (
                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: BOT_COLORS[m.role]?.color, marginBottom: 4, paddingLeft: 4 }}>{BOT_COLORS[m.role]?.label}</div>
              )}
              <div className={`chat-bubble ${m.role === 'user' ? 'user' : 'bot'}`} style={m.role !== 'user' ? { borderLeft: `3px solid ${BOT_COLORS[m.role]?.color}`, background: BOT_COLORS[m.role]?.bg } : {}}>
                <span dangerouslySetInnerHTML={{ __html: m.message.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
              </div>
            </div>
          ))}
          {botsTyping && (
            <div className="chat-bubble bot" style={{ alignSelf: 'flex-start' }}>
              <span className="loading-dots"><span>●</span><span>●</span><span>●</span></span>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="chat-input-area">
        <input className="form-input chat-input" placeholder="Share your thoughts on the topic..." value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()} disabled={botsTyping} />
        <button className="btn btn-primary" onClick={sendMessage} disabled={!input.trim() || botsTyping}>Send →</button>
      </div>
    </div>
  );

  if (view === 'result' && evaluation) return (
    <div className="page animate-fade" style={{ padding: '88px 0 40px' }}>
      <div className="container" style={{ maxWidth: 700 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: '3rem', marginBottom: 12 }}>📊</div>
          <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '2rem', fontWeight: 800, marginBottom: 8 }}>GD Evaluation Report</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{customTopic || selectedTopic}</p>
        </div>

        {/* Overall Score */}
        <div className="card" style={{ textAlign: 'center', marginBottom: 24, background: 'linear-gradient(135deg, rgba(124,58,237,0.1), rgba(59,130,246,0.1))', border: '1px solid rgba(124,58,237,0.3)' }}>
          <div style={{ fontSize: '5rem', fontWeight: 900, fontFamily: "'Outfit', sans-serif", color: evaluation.overallScore >= 7 ? '#10b981' : evaluation.overallScore >= 5 ? '#f59e0b' : '#ef4444' }}>{evaluation.overallScore}<span style={{ fontSize: '2rem', color: 'var(--text-secondary)' }}>/10</span></div>
          <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '1.2rem' }}>Overall Score</div>
        </div>

        {/* Metrics */}
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20 }}>📈 Performance Metrics</h3>
          <MetricBar label="💪 Confidence" value={evaluation.confidence} />
          <MetricBar label="💬 Clarity" value={evaluation.clarity} />
          <MetricBar label="📖 Grammar" value={evaluation.grammar} />
          <MetricBar label="🧠 Argument Strength" value={evaluation.argumentStrength} />
        </div>

        {/* Strengths & Weaknesses */}
        <div className="grid-2" style={{ marginBottom: 24 }}>
          <div className="card" style={{ borderTop: '3px solid #10b981' }}>
            <h3 style={{ color: '#10b981', marginBottom: 12, fontWeight: 700 }}>✅ Strengths</h3>
            {(evaluation.strengths || []).map((s, i) => <p key={i} style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 8, paddingLeft: 8, borderLeft: '2px solid #10b981' }}>{s}</p>)}
          </div>
          <div className="card" style={{ borderTop: '3px solid #ef4444' }}>
            <h3 style={{ color: '#ef4444', marginBottom: 12, fontWeight: 700 }}>⚠️ Areas to Improve</h3>
            {(evaluation.weaknesses || []).map((w, i) => <p key={i} style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 8, paddingLeft: 8, borderLeft: '2px solid #ef4444' }}>{w}</p>)}
          </div>
        </div>

        {/* Feedback */}
        <div className="card" style={{ marginBottom: 24, background: 'rgba(124,58,237,0.05)', border: '1px solid rgba(124,58,237,0.2)' }}>
          <h3 style={{ color: '#a78bfa', fontWeight: 700, marginBottom: 12 }}>📝 Detailed Feedback</h3>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '0.9rem' }}>{evaluation.feedback}</p>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => { setView('setup'); setMessages([]); setEvaluation(null); }}>🔄 New GD Session</button>
          <button className="btn btn-secondary" onClick={() => window.history.back()}>← Back</button>
        </div>
      </div>
    </div>
  );

  return <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div className="loading-spinner" /></div>;
}
