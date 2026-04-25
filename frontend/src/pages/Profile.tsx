import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUser, FiMail, FiFileText, FiStar, FiTrash2, FiEdit2, FiCalendar } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

interface UserSummary {
  _id: string;
  title: string;
  courseName: string;
  createdAt: string;
  averageRating: number;
  totalRatings: number;
}

interface UserActivity {
  _id: string;
  value: number;
  summary: { _id: string; title: string };
  createdAt: string;
}

const Profile = () => {
  const [summaries, setSummaries] = useState<UserSummary[]>([]);
  const [activity, setActivity] = useState<UserActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/users/profile', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await res.json();
      setSummaries(data.summaries || []);
      setActivity(data.activity || []);
    } catch {
      console.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfile(); }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this summary permanently?')) return;
    try {
      const res = await fetch(`/api/summaries/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) setSummaries(prev => prev.filter(s => s._id !== id));
    } catch { }
  };

  if (loading) return (
    <div className="main-content" style={{ textAlign: 'center', paddingTop: '5rem' }}>
      <p style={{ color: 'var(--text-muted)' }}>Loading profile...</p>
    </div>
  );

  return (
    <div className="main-content" style={{ maxWidth: '1100px' }}>
      {/* Profile Header */}
      <div style={{ background: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)', borderRadius: 'var(--radius-lg)', padding: '2.5rem', marginBottom: '2rem', color: 'white', display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
        <div style={{ width: '90px', height: '90px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', border: '3px solid rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', fontWeight: 700, color: 'white', flexShrink: 0 }}>
          {user?.username.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 style={{ color: 'white', marginBottom: '0.25rem' }}>{user?.username}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: 0.85, fontSize: '0.9rem' }}>
            <FiMail /> {user?.email}
          </div>
          <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{summaries.length}</div>
              <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>Summaries</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{activity.length}</div>
              <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>Ratings Given</div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', alignItems: 'start' }}>
        {/* My Summaries */}
        <div>
          <h2 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FiFileText style={{ color: 'var(--primary-color)' }} /> My Summaries
          </h2>
          {summaries.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              <FiFileText style={{ fontSize: '2.5rem', marginBottom: '1rem', opacity: 0.4 }} />
              <p>You haven't uploaded any summaries yet.</p>
              <button className="btn btn-primary" onClick={() => navigate('/summary/new')} style={{ marginTop: '1rem' }}>
                Create Your First Summary
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {summaries.map(s => (
                <div key={s._id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', padding: '1.25rem 1.5rem' }}>
                  <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => navigate(`/summary/${s._id}`)}>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.4rem' }}>
                      <span className="summary-course" style={{ fontSize: '0.7rem' }}>{s.courseName}</span>
                      {s.averageRating > 0 && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', color: '#f59e0b', fontWeight: 600 }}>
                          <FiStar style={{ fill: '#f59e0b' }} /> {s.averageRating.toFixed(1)}
                        </span>
                      )}
                    </div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.3rem' }}>{s.title}</h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <FiCalendar /> {new Date(s.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                    <button className="btn btn-secondary" onClick={() => navigate(`/summary/${s._id}/edit`)} title="Edit" style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }}>
                      <FiEdit2 />
                    </button>
                    <button className="btn btn-secondary" onClick={() => handleDelete(s._id)} title="Delete" style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem', color: '#dc2626' }}>
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Activity Feed */}
        <div>
          <h2 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FiStar style={{ color: '#f59e0b' }} /> Activity
          </h2>
          {activity.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              <FiStar style={{ fontSize: '2rem', opacity: 0.4, marginBottom: '0.75rem' }} />
              <p style={{ fontSize: '0.9rem' }}>No rating activity yet.</p>
            </div>
          ) : (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              {activity.map((item, idx) => (
                <div key={item._id} onClick={() => navigate(`/summary/${item.summary._id}`)}
                  style={{ padding: '1rem 1.5rem', borderBottom: idx < activity.length - 1 ? '1px solid var(--border-color)' : 'none', cursor: 'pointer', transition: 'background 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-color)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'white')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    {[1,2,3,4,5].map(s => (
                      <FiStar key={s} style={{ fontSize: '0.75rem', fill: s <= item.value ? '#f59e0b' : 'none', color: s <= item.value ? '#f59e0b' : '#d1d5db' }} />
                    ))}
                    <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{item.value}/5</span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.summary.title}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
