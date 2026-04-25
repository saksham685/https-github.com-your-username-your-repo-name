import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiSave, FiArrowLeft } from 'react-icons/fi';

const EditSummary = () => {
  const { id } = useParams<{ id: string }>();
  const [title, setTitle] = useState('');
  const [courseName, setCourseName] = useState('');
  const [lectureDate, setLectureDate] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await fetch(`/api/summaries/${id}`);
        const data = await res.json();
        setTitle(data.title);
        setCourseName(data.courseName);
        setLectureDate(data.lectureDate?.slice(0, 10));
        setContent(data.content);
      } catch {
        setError('Failed to load summary');
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await fetch(`/api/summaries/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ title, courseName, lectureDate, content }),
      });
      if (!res.ok) throw new Error('Failed to update');
      navigate(`/summary/${id}`);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="main-content" style={{ textAlign: 'center', paddingTop: '5rem' }}>Loading...</div>;

  return (
    <div className="main-content" style={{ maxWidth: '800px' }}>
      <button className="btn btn-secondary" onClick={() => navigate(-1)} style={{ marginBottom: '2rem', padding: '0.4rem 1rem' }}>
        <FiArrowLeft /> Back
      </button>
      <div className="card">
        <h1 style={{ marginBottom: '0.5rem' }}>Edit Summary</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Update your lecture notes below.</p>
        {error && <div style={{ color: '#dc2626', marginBottom: '1rem', padding: '0.75rem', background: '#fef2f2', borderRadius: '0.5rem' }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div className="form-group">
              <label className="form-label">Course Name</label>
              <input type="text" className="form-input" value={courseName} onChange={e => setCourseName(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Lecture Date</label>
              <input type="date" className="form-input" value={lectureDate} onChange={e => setLectureDate(e.target.value)} required />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Title</label>
            <input type="text" className="form-input" value={title} onChange={e => setTitle(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Summary Content</label>
            <textarea className="form-input" style={{ minHeight: '300px', resize: 'vertical' }} value={content} onChange={e => setContent(e.target.value)} required />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
            <button type="submit" className="btn btn-primary" disabled={saving} style={{ padding: '0.75rem 2rem' }}>
              <FiSave /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditSummary;
