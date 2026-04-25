import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiPlus, FiStar, FiFileText, FiTrendingUp, FiSearch, FiFilter, FiBookOpen } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

interface Summary {
  _id: string;
  title: string;
  courseName: string;
  author: { _id: string; username: string };
  averageRating: number;
  totalRatings: number;
  createdAt: string;
  lectureDate: string;
}

const StarDisplay = ({ rating }: { rating: number }) => (
  <div style={{ display: 'flex', gap: '2px' }}>
    {[1, 2, 3, 4, 5].map(s => (
      <FiStar key={s} style={{ fontSize: '0.8rem', fill: s <= Math.round(rating) ? '#f59e0b' : 'none', color: s <= Math.round(rating) ? '#f59e0b' : '#d1d5db' }} />
    ))}
  </div>
);

const Dashboard = () => {
  const [summaries, setSummaries] = useState<Summary[]>([]);
  const [courses, setCourses] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCourse, setFilterCourse] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const fetchSummaries = async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (filterCourse) params.set('courseName', filterCourse);
      if (sortBy === 'rating') params.set('sort', 'rating');
      const res = await fetch(`/api/summaries?${params}`);
      const data = await res.json();
      setSummaries(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch('/api/courses').then(r => r.json()).then(setCourses).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(fetchSummaries, 300);
    return () => clearTimeout(timer);
  }, [search, filterCourse, sortBy]);

  const topRated = [...summaries].sort((a, b) => b.averageRating - a.averageRating).slice(0, 3);
  const mySummaries = summaries.filter(s => s.author._id === user?.id).length;

  return (
    <div className="main-content">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ marginBottom: '0.25rem', fontSize: '2rem' }}>Good day, {user?.username}! 👋</h1>
          <p style={{ color: 'var(--text-muted)' }}>Here's what's happening in your study hub today.</p>
        </div>
        <Link to="/summary/new" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem', fontSize: '1rem', borderRadius: '0.5rem' }}>
          <FiPlus /> Add New Summary
        </Link>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: '2.5rem' }}>
        <div className="card stat-card">
          <div className="stat-icon"><FiFileText /></div>
          <div className="stat-info"><h4>Total Summaries</h4><p>{summaries.length}</p></div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#fef3c7', color: '#d97706' }}><FiBookOpen /></div>
          <div className="stat-info"><h4>Your Uploads</h4><p>{mySummaries}</p></div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#dcfce7', color: '#15803d' }}><FiTrendingUp /></div>
          <div className="stat-info"><h4>Top Rated</h4><p>{topRated.filter(t => t.averageRating > 0).length}</p></div>
        </div>
      </div>

      {/* Top Rated Section */}
      {topRated.filter(t => t.averageRating >= 4).length > 0 && (
        <div style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FiTrendingUp style={{ color: '#f59e0b' }} /> Top Rated Notes
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
            {topRated.filter(t => t.averageRating >= 4).map((s, idx) => (
              <div key={s._id} className="card interactive-card" onClick={() => navigate(`/summary/${s._id}`)}
                style={{ borderLeft: '3px solid #f59e0b', position: 'relative' }}>
                <div style={{ position: 'absolute', top: '1rem', right: '1rem', background: idx === 0 ? '#f59e0b' : idx === 1 ? '#94a3b8' : '#cd7c2f', color: 'white', borderRadius: '50%', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.75rem' }}>
                  #{idx + 1}
                </div>
                <span className="summary-course">{s.courseName}</span>
                <h3 style={{ marginTop: '0.5rem', marginBottom: '0.5rem', fontSize: '1rem', paddingRight: '2rem' }}>{s.title}</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <StarDisplay rating={s.averageRating} />
                  <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#f59e0b' }}>{s.averageRating.toFixed(1)}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>({s.totalRatings})</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 250px' }}>
          <FiSearch style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input type="text" className="form-input" placeholder="Search summaries..." value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: '2.5rem' }} />
        </div>
        <div style={{ position: 'relative' }}>
          <FiFilter style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
          <select className="form-input" value={filterCourse} onChange={e => setFilterCourse(e.target.value)}
            style={{ paddingLeft: '2.5rem', minWidth: '180px', appearance: 'none' }}>
            <option value="">All Courses</option>
            {courses.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <select className="form-input" value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ minWidth: '140px' }}>
          <option value="recent">Most Recent</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      <h2 style={{ marginBottom: '1.5rem' }}>All Summaries</h2>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
          <p>Loading summaries...</p>
        </div>
      ) : summaries.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <FiFileText style={{ fontSize: '3rem', color: 'var(--text-light)', marginBottom: '1rem' }} />
          <h3 style={{ marginBottom: '0.5rem' }}>No summaries found</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            {search || filterCourse ? 'Try adjusting your filters.' : 'Be the first to share a lecture summary!'}
          </p>
          {!search && !filterCourse && (
            <Link to="/summary/new" className="btn btn-primary">Create Your First Summary</Link>
          )}
        </div>
      ) : (
        <div className="summary-grid">
          {summaries.map(s => (
            <div key={s._id} className="card interactive-card" onClick={() => navigate(`/summary/${s._id}`)}>
              <div className="summary-card-header">
                <span className="summary-course">{s.courseName}</span>
              </div>
              <h3 className="summary-title" style={{ marginBottom: '0.75rem' }}>{s.title}</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <StarDisplay rating={s.averageRating} />
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: s.averageRating > 0 ? '#f59e0b' : 'var(--text-muted)' }}>
                  {s.averageRating > 0 ? s.averageRating.toFixed(1) : 'Not rated'}
                </span>
                {s.totalRatings > 0 && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>({s.totalRatings})</span>}
              </div>
              <div className="summary-footer">
                <div className="author-info">
                  <div className="author-avatar" style={{ background: 'var(--primary-light)', color: 'var(--primary-color)', fontWeight: 700 }}>
                    {s.author.username.charAt(0).toUpperCase()}
                  </div>
                  {s.author.username}
                </div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {new Date(s.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
