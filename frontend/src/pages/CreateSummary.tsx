import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiSave, FiArrowLeft } from 'react-icons/fi';

const CreateSummary = () => {
  const [title, setTitle] = useState('');
  const [courseName, setCourseName] = useState('');
  const [lectureDate, setLectureDate] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { token } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/summaries', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, courseName, lectureDate, content }),
      });

      if (!response.ok) {
        throw new Error('Failed to create summary');
      }

      const data = await response.json();
      navigate(`/summary/${data._id}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content" style={{ maxWidth: '800px' }}>
      <button className="btn btn-secondary" onClick={() => navigate(-1)} style={{ marginBottom: '2rem', padding: '0.4rem 0.75rem' }}>
        <FiArrowLeft /> Back
      </button>

      <div className="card">
        <h1 style={{ marginBottom: '0.5rem' }}>Add New Summary</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Share your lecture notes with the community.</p>

        {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div className="form-group">
              <label className="form-label">Course Name</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. Introduction to Computer Science"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Lecture Date</label>
              <input 
                type="date" 
                className="form-input" 
                value={lectureDate}
                onChange={(e) => setLectureDate(e.target.value)}
                required 
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Title</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. Basics of Algorithms"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Summary Content</label>
            <textarea 
              className="form-input" 
              style={{ minHeight: '300px', resize: 'vertical' }}
              placeholder="Write your summary here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required 
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <FiSave /> {loading ? 'Saving...' : 'Publish Summary'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateSummary;
