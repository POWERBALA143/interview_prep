import { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function Results() {
  const [gdSessions, setGdSessions] = useState([]);
  const [hrSessions, setHrSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const [gdRes, hrRes] = await Promise.all([
          api.get('/gd/sessions'),
          api.get('/hr/sessions')
        ]);
        setGdSessions(gdRes.data.sessions || []);
        setHrSessions(hrRes.data.sessions || []);
      } catch (err) {
        toast.error('Failed to load past results');
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, []);

  const formatDate = (dateString) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    }).format(new Date(dateString || Date.now()));
  };

  const getScoreColor = (score) => {
    if (score >= 8) return '#10b981';
    if (score >= 5) return '#f59e0b';
    return '#ef4444';
  };

  if (loading) return <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div className="loading-spinner" /></div>;

  return (
    <div className="page animate-fade" style={{ padding: '88px 0 40px' }}>
      <div className="container" style={{ maxWidth: 900 }}>
        <div style={{ marginBottom: 40, borderBottom: '1px solid var(--border)', paddingBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '2.5rem', fontWeight: 800, marginBottom: 8 }}>
              Performance <span className="gradient-text">Analytics</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>Review your past sessions and track your improvement over time</p>
          </div>
          <div style={{ padding: '12px 24px', background: 'var(--bg-card)', borderRadius: 12, border: '1px solid var(--border)', display: 'flex', gap: 24 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: "'Outfit', sans-serif" }}>{gdSessions.length}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>GD Sessions</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: "'Outfit', sans-serif" }}>{hrSessions.length}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>HR Sessions</div>
            </div>
          </div>
        </div>

        {/* GD Sessions */}
        <div style={{ marginBottom: 48 }}>
          <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.5rem', fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: '1.5rem' }}>🗣️</span> Group Discussion History
          </h2>

          {gdSessions.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 48, background: 'rgba(255,255,255,0.02)' }}>
              <div style={{ fontSize: '3rem', marginBottom: 16 }}>👻</div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: 8 }}>No GD sessions yet</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Start your first group discussion to get AI feedback.</p>
              <button className="btn btn-primary" onClick={() => window.location.href = '/gd'}>Start GD Simulator</button>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 16 }}>
              {gdSessions.map((session, i) => (
                <div key={session._id || i} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderLeft: `4px solid ${getScoreColor(session.evaluation?.overallScore || 0)}` }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                      <span className="badge badge-purple">{formatDate(session.createdAt)}</span>
                      {session.status === 'completed' && <span className="badge badge-green">Completed</span>}
                    </div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 4 }}>{session.topic}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{session.evaluation?.feedback || 'Session in progress...'}</p>
                  </div>
                  {session.evaluation?.overallScore > 0 && (
                    <div style={{ textAlign: 'center', marginLeft: 24, paddingLeft: 24, borderLeft: '1px solid var(--border)' }}>
                      <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: "'Outfit', sans-serif", color: getScoreColor(session.evaluation.overallScore) }}>{session.evaluation.overallScore}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>out of 10</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* HR Sessions */}
        <div style={{ marginBottom: 48 }}>
          <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.5rem', fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: '1.5rem' }}>💼</span> HR Interview History
          </h2>

          {hrSessions.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 48, background: 'rgba(255,255,255,0.02)' }}>
              <div style={{ fontSize: '3rem', marginBottom: 16 }}>👻</div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: 8 }}>No HR interviews yet</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Practice behavioral questions to build your confidence.</p>
              <button className="btn btn-primary" onClick={() => window.location.href = '/hr'}>Start HR Interview</button>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 16 }}>
              {hrSessions.map((session, i) => (
                <div key={session._id || i} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderLeft: `4px solid ${getScoreColor(session.overallScore || 0)}` }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                      <span className="badge badge-blue">{formatDate(session.createdAt)}</span>
                      <span className="badge badge-orange">{session.jobRole || 'Software Engineer'}</span>
                    </div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 4 }}>{session.questionsAndAnswers?.length || 0} Questions Answered</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{session.overallFeedback || 'Session in progress...'}</p>
                  </div>
                  {session.overallScore > 0 && (
                    <div style={{ textAlign: 'center', marginLeft: 24, paddingLeft: 24, borderLeft: '1px solid var(--border)' }}>
                      <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: "'Outfit', sans-serif", color: getScoreColor(session.overallScore) }}>{session.overallScore}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>out of 10</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
