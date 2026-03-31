import { useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function HRInterview() {
  const [view, setView] = useState('setup'); // 'setup' | 'interview' | 'result'
  const [jobRole, setJobRole] = useState('Software Engineer');
  const [sessionData, setSessionData] = useState(null);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [answersList, setAnswersList] = useState([]);
  const [overallResult, setOverallResult] = useState(null);

  const startInterview = async () => {
    if (!jobRole.trim()) return toast.error('Please enter a job role');
    setLoading(true);
    try {
      const res = await api.post('/hr/start-interview', { jobRole });
      setSessionData(res.data);
      setAnswersList([]);
      setView('interview');
    } catch (err) {
      toast.error('Failed to start interview');
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async () => {
    if (!currentAnswer.trim()) return toast.error('Please enter your answer');
    setLoading(true);
    try {
      const res = await api.post('/hr/answer', {
        sessionId: sessionData.sessionId,
        questionIndex: sessionData.questionIndex,
        question: sessionData.question,
        answer: currentAnswer,
        jobRole
      });

      const { evaluation, nextQuestion, nextIndex, isComplete } = res.data;

      const answeredQ = {
        question: sessionData.question,
        answer: currentAnswer,
        score: evaluation.score,
        feedback: evaluation.feedback,
        metrics: evaluation
      };

      setAnswersList(p => [...p, answeredQ]);
      setCurrentAnswer('');

      if (isComplete) {
        completeInterview([...answersList, answeredQ]);
      } else {
        setSessionData(p => ({ ...p, question: nextQuestion, questionIndex: nextIndex }));
      }
    } catch (err) {
      toast.error('Failed to submit answer');
    } finally {
      setLoading(false);
    }
  };

  const completeInterview = async (allAnswers) => {
    setLoading(true);
    try {
      const res = await api.post('/hr/complete', {
        sessionId: sessionData.sessionId,
        allAnswers,
        jobRole
      });
      setOverallResult(res.data.overallFeedback);
      setView('result');
    } catch (err) {
      toast.error('Failed to complete interview');
      setView('result');
    } finally {
      setLoading(false);
    }
  };

  if (view === 'setup') return (
    <div className="page animate-fade" style={{ padding: '88px 0 40px' }}>
      <div className="container" style={{ maxWidth: 640 }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ width: 80, height: 80, background: 'var(--gradient-primary)', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, margin: '0 auto 24px', boxShadow: 'var(--shadow-glow)' }}>💼</div>
          <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '2.5rem', fontWeight: 800, marginBottom: 12 }}>
            HR <span className="gradient-text">Interview Sync</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>Practice tough HR questions and get real-time feedback on your speech construct and confidence.</p>
        </div>

        <div className="card" style={{ padding: 40 }}>
          <div className="form-group" style={{ marginBottom: 32 }}>
            <label className="form-label" style={{ fontSize: '1rem', marginBottom: 12 }}>What role are you interviewing for?</label>
            <input className="form-input" style={{ fontSize: '1.1rem', padding: 16 }} value={jobRole} onChange={e => setJobRole(e.target.value)} placeholder="e.g. Frontend Developer, Data Analyst..." />
          </div>

          <div style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.3)', padding: 20, borderRadius: 12, marginBottom: 32 }}>
            <h4 style={{ color: '#60a5fa', fontWeight: 600, marginBottom: 8, display: 'flex', gap: 8 }}><span style={{ fontSize: '1.2rem' }}>🤖</span> AI Interviewer Focus</h4>
            <ul style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.8, paddingLeft: 24, margin: 0 }}>
              <li>Evaluates vocabulary and grammar</li>
              <li>Scores your confidence and clarity</li>
              <li>Checks STAR method usage</li>
              <li>Provides better answer suggestions</li>
            </ul>
          </div>

          <button className="btn btn-primary btn-lg" onClick={startInterview} disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
            {loading ? '⏳ Preparing Interview Room...' : '🎙️ Start Interview Practice'}
          </button>
        </div>
      </div>
    </div>
  );

  if (view === 'interview' && sessionData) return (
    <div className="page animate-fade" style={{ padding: '88px 0 40px' }}>
      <div className="container" style={{ maxWidth: 840 }}>
        {/* Header */}
        <div className="card" style={{ marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px' }}>
          <div>
            <span className="badge badge-purple" style={{ marginBottom: 8 }}>Question {sessionData.questionIndex + 1} of {sessionData.totalQuestions}</span>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600 }}>Role: <span style={{ color: 'var(--text-primary)' }}>{jobRole}</span></div>
          </div>
          <button className="btn btn-danger btn-sm" onClick={() => completeInterview(answersList)}>End Early</button>
        </div>

        <div className="grid-2" style={{ gridTemplateColumns: '1fr 340px', gap: 24 }}>
          {/* Main Area */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* AI Question */}
            <div className="card" style={{ borderTop: '4px solid var(--accent-blue)', background: 'linear-gradient(180deg, rgba(59,130,246,0.05) 0%, transparent 100%)' }}>
              <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(59,130,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>🤖</div>
                <div>
                  <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.25rem', fontWeight: 700, marginBottom: 8, color: '#60a5fa' }}>Interviewer</h3>
                  <p style={{ fontSize: '1.2rem', lineHeight: 1.6, fontWeight: 500 }}>{sessionData.question}</p>
                </div>
              </div>
            </div>

            {/* Answer Input */}
            <div className="card">
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 16, color: 'var(--text-secondary)' }}>Your Answer</label>
              <textarea
                className="form-input"
                style={{ minHeight: 180, fontSize: '1rem', lineHeight: 1.7, marginBottom: 16 }}
                placeholder="Type your answer here... (Tip: Use the STAR method)"
                value={currentAnswer}
                onChange={e => setCurrentAnswer(e.target.value)}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-primary btn-lg" onClick={submitAnswer} disabled={loading || !currentAnswer.trim()}>
                  {loading ? 'Evaluating...' : 'Submit Answer →'}
                </button>
              </div>
            </div>
          </div>

          {/* History / Tips Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div className="card" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
              <h4 style={{ fontWeight: 700, marginBottom: 16 }}>📝 Best Practices</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { title: 'STAR Method', desc: 'Situation, Task, Action, Result' },
                  { title: 'Be Concise', desc: 'Keep answers under 2 minutes' },
                  { title: 'Metric-Driven', desc: 'Use numbers to show impact' },
                  { title: 'Positive Tone', desc: 'Frame challenges positively' }
                ].map((tip, i) => (
                  <div key={i} style={{ padding: 12, background: 'rgba(255,255,255,0.03)', borderRadius: 8 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--accent-purple)' }}>{tip.title}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 4 }}>{tip.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {answersList.length > 0 && (
              <div className="card" style={{ maxHeight: 300, overflowY: 'auto' }}>
                <h4 style={{ fontWeight: 700, marginBottom: 16 }}>Recent Feedback</h4>
                {answersList.slice(-2).reverse().map((ans, i) => (
                  <div key={i} style={{ paddingBottom: 16, marginBottom: 16, borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span className="badge badge-blue">Score: {ans.score}/10</span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>"{ans.feedback}"</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  if (view === 'result' && overallResult) return (
    <div className="page animate-fade" style={{ padding: '88px 0 40px' }}>
      <div className="container" style={{ maxWidth: 800 }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '2.5rem', fontWeight: 800, marginBottom: 16 }}>Interview Complete! 🎉</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>Here is your comprehensive performance analysis</p>
        </div>

        <div className="grid-2" style={{ marginBottom: 32 }}>
          {/* Score Card */}
          <div className="card" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 40, borderTop: '4px solid var(--accent-purple)', background: 'linear-gradient(135deg, rgba(124,58,237,0.05) 0%, transparent 100%)' }}>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 16 }}>Overall Score</div>
            <div style={{ fontSize: '5rem', fontWeight: 900, fontFamily: "'Outfit', sans-serif", color: 'var(--accent-purple)', lineHeight: 1 }}>{overallResult.overallScore}<span style={{ fontSize: '2rem', color: 'var(--text-muted)' }}>/10</span></div>
            <div style={{ marginTop: 24 }}>
              <span className={`badge ${overallResult.hiringRecommendation?.includes('Hire') ? 'badge-green' : 'badge-orange'}`} style={{ fontSize: '1rem', padding: '6px 16px' }}>
                Recommendation: {overallResult.hiringRecommendation || 'Keep Preparing'}
              </span>
            </div>
          </div>

          {/* Overall Feedback */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <h3 style={{ fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: '1.5rem' }}>🎯</span> Assessment
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.8 }}>{overallResult.overallFeedback}</p>
          </div>
        </div>

        {/* Suggestions */}
        <div className="card" style={{ marginBottom: 40, background: 'rgba(59,130,246,0.05)', border: '1px solid rgba(59,130,246,0.2)' }}>
          <h3 style={{ color: '#60a5fa', fontWeight: 700, marginBottom: 20 }}>💡 Top Suggestions for Improvement</h3>
          <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, paddingLeft: 0, listStyle: 'none' }}>
            {(overallResult.suggestions || []).map((s, i) => (
              <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#3b82f6', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, flexShrink: 0, marginTop: 2 }}>{i+1}</div>
                <span style={{ color: 'var(--text-primary)', lineHeight: 1.6 }}>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Detailed Q&A Review */}
        <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, marginBottom: 24, fontSize: '1.5rem' }}>Detailed Review</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, marginBottom: 40 }}>
          {answersList.map((ans, i) => (
            <div key={i} className="card" style={{ borderLeft: '3px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <h4 style={{ fontWeight: 600, fontSize: '1.1rem', flex: 1, paddingRight: 24 }}>Q{i+1}. {ans.question}</h4>
                <div style={{ background: 'var(--gradient-primary)', color: 'white', padding: '4px 12px', borderRadius: 999, fontWeight: 700, fontSize: '0.8rem' }}>Score: {ans.score}/10</div>
              </div>
              <div style={{ padding: 16, background: 'rgba(255,255,255,0.03)', borderRadius: 8, marginBottom: 16 }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: 8, letterSpacing: 1 }}>Your Answer:</div>
                <p style={{ color: 'var(--text-primary)', lineHeight: 1.7 }}>{ans.answer}</p>
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div style={{ fontSize: '1.2rem' }}>💬</div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>{ans.feedback}</p>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 16 }}>
          <button className="btn btn-primary btn-lg" onClick={() => setView('setup')}>🔄 Start Another Interview</button>
          <button className="btn btn-secondary btn-lg" onClick={() => window.location.href = '/dashboard'}>Return to Dashboard</button>
        </div>
      </div>
    </div>
  );

  return <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div className="loading-spinner" /></div>;
}
