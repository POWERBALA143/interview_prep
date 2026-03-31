import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const COMPANIES = [
  { id: 'tcs', name: 'TCS', logo: '🔵', color: '#0052CC', desc: 'Tata Consultancy Services' },
  { id: 'infosys', name: 'Infosys', logo: '🟢', color: '#007CC3', desc: 'Infosys Limited' },
  { id: 'wipro', name: 'Wipro', logo: '🟣', color: '#6B2D8B', desc: 'Wipro Technologies' },
  { id: 'google', name: 'Google', logo: '🔴', color: '#EA4335', desc: 'Google LLC' },
  { id: 'amazon', name: 'Amazon', logo: '🟠', color: '#FF9900', desc: 'Amazon Web Services' },
  { id: 'microsoft', name: 'Microsoft', logo: '🪟', color: '#00A4EF', desc: 'Microsoft Corporation' },
  { id: 'accenture', name: 'Accenture', logo: '🔶', color: '#A100FF', desc: 'Accenture plc' },
  { id: 'cognizant', name: 'Cognizant', logo: '⚡', color: '#1B449C', desc: 'Cognizant Technology' }
];

const CATEGORIES = ['All', 'Quantitative', 'Logical', 'Verbal'];
const QUIZ_DURATION = 900; // 15 minutes

export default function Aptitude() {
  const [view, setView] = useState('companies'); // 'companies' | 'quiz' | 'result'
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [category, setCategory] = useState('All');
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showExplanation, setShowExplanation] = useState(false);
  const [timeLeft, setTimeLeft] = useState(QUIZ_DURATION);
  const [quizResult, setQuizResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Timer
  useEffect(() => {
    if (view !== 'quiz' || timeLeft <= 0) return;
    const t = setInterval(() => setTimeLeft(p => p - 1), 1000);
    return () => clearInterval(t);
  }, [view, timeLeft]);

  useEffect(() => {
    if (timeLeft === 0 && view === 'quiz') submitQuiz();
  }, [timeLeft, view]);

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const startQuiz = async (company) => {
    setSelectedCompany(company);
    setLoading(true);
    try {
      const cat = category === 'All' ? '' : category;
      const res = await api.get(`/aptitude/questions?company=${company.id}&category=${cat}`);
      const qs = res.data.questions.slice(0, 15);
      setQuestions(qs);
      setAnswers({});
      setCurrentQ(0);
      setTimeLeft(QUIZ_DURATION);
      setShowExplanation(false);
      setView('quiz');
    } catch (err) {
      toast.error('Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  const selectAnswer = (idx) => {
    if (answers[currentQ] !== undefined) return;
    setAnswers(p => ({ ...p, [currentQ]: idx }));
    setShowExplanation(true);
  };

  const nextQuestion = () => {
    setShowExplanation(false);
    if (currentQ < questions.length - 1) setCurrentQ(p => p + 1);
    else submitQuiz();
  };

  const submitQuiz = useCallback(() => {
    if (quizResult) return;
    let score = 0;
    const results = questions.map((q, i) => {
      const isCorrect = answers[i] === q.correctAnswer;
      if (isCorrect) score++;
      return { ...q, userAnswer: answers[i], isCorrect };
    });
    setQuizResult({ score, total: questions.length, percentage: Math.round((score / questions.length) * 100), results, timeTaken: QUIZ_DURATION - timeLeft });
    setView('result');
  }, [answers, questions, quizResult, timeLeft]);

  if (view === 'companies') return (
    <div className="page animate-fade" style={{ padding: '88px 0 40px' }}>
      <div className="container">
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '2rem', fontWeight: 800, marginBottom: 8 }}>
            📊 Aptitude <span className="gradient-text">Practice</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Select a company to practice company-specific aptitude questions</p>
        </div>

        {/* Category Filter */}
        <div style={{ marginBottom: 32 }}>
          <h3 style={{ fontWeight: 600, marginBottom: 12, color: 'var(--text-secondary)', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: 1 }}>Filter by Category</h3>
          <div className="tabs" style={{ maxWidth: 500 }}>
            {CATEGORIES.map(c => (
              <div key={c} className={`tab ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>{c}</div>
            ))}
          </div>
        </div>

        <div className="grid-4">
          {COMPANIES.map(c => (
            <div key={c.id} className="company-card" onClick={() => !loading && startQuiz(c)} style={{ opacity: loading ? 0.6 : 1 }}>
              <div className="company-logo">{c.logo}</div>
              <div className="company-name" style={{ color: c.color }}>{c.name}</div>
              <div className="company-desc">{c.desc}</div>
              <div style={{ marginTop: 12, display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="badge badge-blue">Quant</span>
                <span className="badge badge-purple">Logical</span>
                <span className="badge badge-green">Verbal</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  if (view === 'quiz' && questions.length > 0) {
    const q = questions[currentQ];
    const answered = answers[currentQ] !== undefined;
    const progress = ((currentQ + 1) / questions.length) * 100;
    const isLowTime = timeLeft < 60;

    return (
      <div className="page animate-fade" style={{ padding: '88px 0 40px' }}>
        <div className="container" style={{ maxWidth: 800 }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
            <div>
              <div style={{ display: 'flex', items: 'center', gap: 12, marginBottom: 8 }}>
                <span style={{ fontSize: '1.5rem' }}>{selectedCompany.logo}</span>
                <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700 }}>{selectedCompany.name} — {q.category}</h2>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Question {currentQ + 1} of {questions.length}</p>
            </div>
            <div className={`timer-ring ${isLowTime ? 'warning' : ''}`}>
              {formatTime(timeLeft)}
            </div>
          </div>

          {/* Progress */}
          <div className="progress-bar" style={{ marginBottom: 32 }}>
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>

          {/* Answered count */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
            {questions.map((_, i) => (
              <div key={i} style={{ width: 28, height: 28, borderRadius: '50%', background: i === currentQ ? 'var(--gradient-primary)' : answers[i] !== undefined ? 'rgba(16,185,129,0.3)' : 'rgba(255,255,255,0.06)', border: i === currentQ ? 'none' : '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer' }} onClick={() => { setCurrentQ(i); setShowExplanation(answers[i] !== undefined); }}>{i + 1}</div>
            ))}
          </div>

          {/* Question */}
          <div className="card" style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 20 }}>
              <span className={`badge ${q.difficulty === 'Easy' ? 'badge-green' : q.difficulty === 'Hard' ? 'badge-red' : 'badge-orange'}`}>{q.difficulty}</span>
              <span className="badge badge-blue">{q.category}</span>
            </div>
            <p style={{ fontSize: '1.05rem', lineHeight: 1.8, fontWeight: 500 }}>{q.question}</p>
          </div>

          {/* Options */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
            {q.options.map((opt, i) => {
              let cls = 'option-btn';
              if (answered) {
                if (i === q.correctAnswer) cls += ' correct';
                else if (i === answers[currentQ] && i !== q.correctAnswer) cls += ' wrong';
              }
              return (
                <button key={i} className={cls} onClick={() => selectAnswer(i)} disabled={answered}>
                  <span className="option-label">{String.fromCharCode(65 + i)}</span>
                  {opt}
                </button>
              );
            })}
          </div>

          {/* Explanation */}
          {showExplanation && answered && (
            <div className="card animate-up" style={{ marginBottom: 24, background: answers[currentQ] === q.correctAnswer ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)', border: `1px solid ${answers[currentQ] === q.correctAnswer ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}` }}>
              <p style={{ fontWeight: 600, marginBottom: 8 }}>{answers[currentQ] === q.correctAnswer ? '✅ Correct!' : '❌ Incorrect'}</p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.7 }}><strong>Explanation:</strong> {q.explanation}</p>
            </div>
          )}

          <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between' }}>
            <button className="btn btn-secondary" onClick={() => setView('companies')}>← Exit Quiz</button>
            {answered && (
              <button className="btn btn-primary" onClick={nextQuestion}>
                {currentQ < questions.length - 1 ? 'Next Question →' : 'Submit Quiz 🏁'}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (view === 'result' && quizResult) {
    const { score, total, percentage, results } = quizResult;
    const grade = percentage >= 80 ? { label: 'Excellent! 🏆', color: '#10b981' } : percentage >= 60 ? { label: 'Good Job! 👍', color: '#3b82f6' } : percentage >= 40 ? { label: 'Keep Practicing 📚', color: '#f59e0b' } : { label: 'Needs Improvement 💪', color: '#ef4444' };

    return (
      <div className="page animate-fade" style={{ padding: '88px 0 40px' }}>
        <div className="container" style={{ maxWidth: 800 }}>
          <div className="card" style={{ textAlign: 'center', marginBottom: 32, background: 'linear-gradient(135deg, rgba(124,58,237,0.1), rgba(59,130,246,0.1))', border: '1px solid rgba(124,58,237,0.3)' }}>
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>🎯</div>
            <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '2rem', fontWeight: 800, color: grade.color, marginBottom: 8 }}>{grade.label}</h1>
            <div style={{ fontSize: '4rem', fontWeight: 900, fontFamily: "'Outfit', sans-serif", color: grade.color, marginBottom: 4 }}>{percentage}%</div>
            <p style={{ color: 'var(--text-secondary)' }}>You got <strong style={{ color: 'white' }}>{score} out of {total}</strong> questions correct</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 8 }}>Time taken: {Math.floor(quizResult.timeTaken / 60)}m {quizResult.timeTaken % 60}s</p>
          </div>

          <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, marginBottom: 16 }}>📋 Question Review</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 32 }}>
            {results.map((r, i) => (
              <div key={i} className="card" style={{ borderLeft: `4px solid ${r.isCorrect ? '#10b981' : '#ef4444'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 500, marginBottom: 8, fontSize: '0.9rem' }}>Q{i + 1}. {r.question}</p>
                    <p style={{ fontSize: '0.8rem', color: r.isCorrect ? '#34d399' : '#f87171' }}>{r.isCorrect ? '✅' : '❌'} {r.isCorrect ? 'Correct' : `Your answer: ${r.options?.[r.userAnswer] || 'Not answered'}`}</p>
                    {!r.isCorrect && <p style={{ fontSize: '0.8rem', color: '#34d399', marginTop: 4 }}>✅ Correct: {r.options?.[r.correctAnswer]}</p>}
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 6 }}>{r.explanation}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => { setView('companies'); setQuizResult(null); }}>← Back to Companies</button>
            <button className="btn btn-secondary" onClick={() => startQuiz(selectedCompany)}>🔄 Retry Quiz</button>
          </div>
        </div>
      </div>
    );
  }

  return <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div className="loading-spinner" /></div>;
}
