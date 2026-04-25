import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FiArrowLeft, FiStar, FiUser, FiCalendar, FiBook, FiTrash2, FiEdit2, FiThumbsUp } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

interface Rating {
  _id: string;
  value: number;
  user: { _id: string; username: string };
  createdAt: string;
}

interface Summary {
  _id: string;
  title: string;
  courseName: string;
  content: string;
  author: { _id: string; username: string };
  lectureDate: string;
  createdAt: string;
  ratings: Rating[];
  averageRating: number;
  totalRatings: number;
}

const SummaryDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [hoverRating, setHoverRating] = useState(0);
  const [userRating, setUserRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [ratingMsg, setRatingMsg] = useState('');
  const [helpful, setHelpful] = useState(false);
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const fetchSummary = async () => {
    try {
      const res = await fetch(`/api/summaries/${id}`);
      if (!res.ok) throw new Error('Not found');
      const data = await res.json();
      setSummary(data);
      const myRating = data.ratings.find((r: Rating) => r.user._id === user?.id);
      if (myRating) setUserRating(myRating.value);
    } catch {
      setSummary(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSummary(); }, [id]);

  const handleRate = async (value: number) => {
    if (userRating > 0 || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/summaries/${id}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ value }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setUserRating(value);
      setRatingMsg('Thanks for your rating!');
      fetchSummary();
    } catch (e: any) {
      setRatingMsg(e.message || 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this summary permanently?')) return;
    await fetch(`/api/summaries/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    navigate('/');
  };

  if (loading) return (
    <div className="main-content" style={{ textAlign: 'center', paddingTop: '5rem' }}>
      <div style={{ fontSize: '2rem' }}>⏳</div><p style={{ color: 'var(--text-muted)', marginTop: '1rem' }}>Loading...</p>
    </div>
  );
  if (!summary) return (
    <div className="main-content">
      <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
        <h3>Summary not found</h3>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>Go Back</Link>
      </div>
    </div>
  );

  const isAuthor = user?.id === summary.author._id;

  return (
    <div className="main-content" style={{ maxWidth: '850px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', alignItems: 'center' }}>
        <button className="btn btn-secondary" onClick={() => navigate(-1)} style={{ padding: '0.4rem 1rem' }}>
          <FiArrowLeft /> Back
        </button>
        {isAuthor && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link to={`/summary/${id}/edit`} className="btn btn-secondary" style={{ padding: '0.4rem 1rem', fontSize: '0.875rem' }}>
              <FiEdit2 /> Edit
            </Link>
            <button className="btn btn-secondary" onClick={handleDelete} style={{ padding: '0.4rem 1rem', fontSize: '0.875rem', color: '#dc2626' }}>
              <FiTrash2 /> Delete
            </button>
          </div>
        )}
      </div>

      <div className="card" style={{ padding: '3rem' }}>
        {/* Metadata */}
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="summary-course" style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}>
            <FiBook style={{ display: 'inline', marginRight: '0.4rem', verticalAlign: 'middle' }} />
            {summary.courseName}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            <FiCalendar />
            {new Date(summary.lectureDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
        </div>

        <h1 style={{ fontSize: '2.25rem', lineHeight: '1.2', marginBottom: '1.5rem' }}>{summary.title}</h1>

        {/* Author & Rating Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.125rem' }}>
              {summary.author.username.charAt(0).toUpperCase()}
            </div>
            <div>
              <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>{summary.author.username}</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Posted {new Date(summary.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'var(--bg-color)', padding: '0.75rem 1.25rem', borderRadius: 'var(--radius-full)' }}>
            <div style={{ display: 'flex', gap: '2px' }}>
              {[1,2,3,4,5].map(s => <FiStar key={s} style={{ color: s <= Math.round(summary.averageRating) ? '#f59e0b' : '#d1d5db', fill: s <= Math.round(summary.averageRating) ? '#f59e0b' : 'none', fontSize: '1rem' }} />)}
            </div>
            <span style={{ fontWeight: 700, fontSize: '1.125rem' }}>
              {summary.averageRating > 0 ? summary.averageRating.toFixed(1) : '—'}
            </span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              {summary.totalRatings > 0 ? `(${summary.totalRatings} rating${summary.totalRatings !== 1 ? 's' : ''})` : 'No ratings yet'}
            </span>
          </div>
        </div>

        {/* Content */}
        <div style={{ fontSize: '1.05rem', lineHeight: '1.9', color: '#334155', whiteSpace: 'pre-wrap', marginBottom: '3rem' }}>
          {summary.content}
        </div>

        {/* Helpful Button */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
          <button
            onClick={() => setHelpful(!helpful)}
            className="btn"
            style={{
              background: helpful ? '#dcfce7' : 'var(--bg-color)',
              color: helpful ? '#15803d' : 'var(--text-muted)',
              border: `1px solid ${helpful ? '#86efac' : 'var(--border-color)'}`,
              padding: '0.6rem 1.5rem',
              borderRadius: 'var(--radius-full)',
              fontWeight: 500,
            }}
          >
            <FiThumbsUp /> {helpful ? 'Marked as Helpful!' : 'Mark as Helpful'}
          </button>
        </div>

        {/* Rating Section */}
        {!isAuthor && (
          <div style={{ background: 'var(--bg-color)', padding: '2rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
            <h3 style={{ marginBottom: '0.5rem' }}>Rate This Summary</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              {userRating > 0 ? `You rated this ${userRating}/5 stars.` : 'Help others find the best notes!'}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
              {[1,2,3,4,5].map(star => (
                <button
                  key={star}
                  disabled={userRating > 0 || submitting}
                  onClick={() => handleRate(star)}
                  onMouseEnter={() => userRating === 0 && setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  style={{
                    background: 'none', border: 'none', padding: '0.25rem',
                    fontSize: '2.25rem', cursor: userRating > 0 ? 'default' : 'pointer',
                    transition: 'transform 0.15s',
                    transform: hoverRating >= star && userRating === 0 ? 'scale(1.2)' : 'scale(1)',
                  }}
                >
                  <FiStar style={{
                    fill: (hoverRating >= star && userRating === 0) || userRating >= star ? '#f59e0b' : 'none',
                    color: (hoverRating >= star && userRating === 0) || userRating >= star ? '#f59e0b' : '#d1d5db',
                  }} />
                </button>
              ))}
            </div>
            {ratingMsg && (
              <p style={{ marginTop: '1rem', color: ratingMsg.includes('Thanks') ? '#15803d' : '#dc2626', fontWeight: 500 }}>
                {ratingMsg}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SummaryDetail;
