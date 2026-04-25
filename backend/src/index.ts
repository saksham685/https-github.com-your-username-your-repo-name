import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const PORT = 5000;
const JWT_SECRET = 'lecturenotes_secret_key_2024';

app.use(cors());
app.use(express.json());

// ─── In-Memory Data Store ─────────────────────────────────────────────────────
interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  createdAt: string;
}

interface Rating {
  id: string;
  value: number;
  userId: string;
  username: string;
  summaryId: string;
  createdAt: string;
}

interface Summary {
  id: string;
  title: string;
  courseName: string;
  lectureDate: string;
  content: string;
  authorId: string;
  authorName: string;
  ratings: Rating[];
  createdAt: string;
}

const users: User[] = [];
const summaries: Summary[] = [];

// ─── Auth Middleware ──────────────────────────────────────────────────────────
const authenticate = (req: any, res: any, next: any) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) { res.status(401).json({ message: 'Authentication required' }); return; }
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    req.userId = decoded.userId;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// ─── Auth Routes ─────────────────────────────────────────────────────────────
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      res.status(400).json({ message: 'All fields are required' }); return;
    }
    if (users.find(u => u.email === email)) {
      res.status(400).json({ message: 'Email already in use' }); return;
    }
    if (users.find(u => u.username === username)) {
      res.status(400).json({ message: 'Username already taken' }); return;
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user: User = { id: uuidv4(), username, email, password: hashedPassword, createdAt: new Date().toISOString() };
    users.push(user);
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: user.id, username: user.username, email: user.email } });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ message: 'Email and password are required' }); return;
    }
    const user = users.find(u => u.email === email);
    if (!user) { res.status(400).json({ message: 'Invalid credentials' }); return; }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) { res.status(400).json({ message: 'Invalid credentials' }); return; }
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, username: user.username, email: user.email } });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── Summary Routes ───────────────────────────────────────────────────────────
const summaryToResponse = (s: Summary) => {
  const avgRating = s.ratings.length > 0
    ? s.ratings.reduce((acc, r) => acc + r.value, 0) / s.ratings.length : 0;
  return {
    _id: s.id,
    title: s.title,
    courseName: s.courseName,
    lectureDate: s.lectureDate,
    content: s.content,
    author: { _id: s.authorId, username: s.authorName },
    averageRating: avgRating,
    totalRatings: s.ratings.length,
    ratings: s.ratings.map(r => ({ _id: r.id, value: r.value, user: { _id: r.userId, username: r.username }, createdAt: r.createdAt })),
    createdAt: s.createdAt,
  };
};

app.get('/api/summaries', (req, res) => {
  const { search, courseName, sort } = req.query as any;
  let result = [...summaries];
  if (search) result = result.filter(s => s.title.toLowerCase().includes(search.toLowerCase()));
  if (courseName) result = result.filter(s => s.courseName === courseName);
  result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  let mapped = result.map(summaryToResponse);
  if (sort === 'rating') mapped = mapped.sort((a, b) => b.averageRating - a.averageRating);
  res.json(mapped);
});

app.get('/api/summaries/:id', (req, res) => {
  const summary = summaries.find(s => s.id === req.params.id);
  if (!summary) { res.status(404).json({ message: 'Summary not found' }); return; }
  res.json(summaryToResponse(summary));
});

app.post('/api/summaries', authenticate, (req: any, res) => {
  const { title, courseName, lectureDate, content } = req.body;
  if (!title || !courseName || !lectureDate || !content) {
    res.status(400).json({ message: 'All fields are required' }); return;
  }
  const user = users.find(u => u.id === req.userId);
  if (!user) { res.status(404).json({ message: 'User not found' }); return; }
  const summary: Summary = {
    id: uuidv4(), title, courseName, lectureDate, content,
    authorId: user.id, authorName: user.username,
    ratings: [], createdAt: new Date().toISOString(),
  };
  summaries.push(summary);
  res.status(201).json(summaryToResponse(summary));
});

app.put('/api/summaries/:id', authenticate, (req: any, res) => {
  const summary = summaries.find(s => s.id === req.params.id);
  if (!summary) { res.status(404).json({ message: 'Not found' }); return; }
  if (summary.authorId !== req.userId) { res.status(403).json({ message: 'Not authorized' }); return; }
  const { title, courseName, lectureDate, content } = req.body;
  if (title) summary.title = title;
  if (courseName) summary.courseName = courseName;
  if (lectureDate) summary.lectureDate = lectureDate;
  if (content) summary.content = content;
  res.json(summaryToResponse(summary));
});

app.delete('/api/summaries/:id', authenticate, (req: any, res) => {
  const index = summaries.findIndex(s => s.id === req.params.id);
  if (index === -1) { res.status(404).json({ message: 'Not found' }); return; }
  if (summaries[index].authorId !== req.userId) { res.status(403).json({ message: 'Not authorized' }); return; }
  summaries.splice(index, 1);
  res.json({ message: 'Deleted successfully' });
});

app.post('/api/summaries/:id/rate', authenticate, (req: any, res) => {
  const summary = summaries.find(s => s.id === req.params.id);
  if (!summary) { res.status(404).json({ message: 'Not found' }); return; }
  const { value } = req.body;
  if (!value || value < 1 || value > 5) { res.status(400).json({ message: 'Rating must be 1-5' }); return; }
  const alreadyRated = summary.ratings.find(r => r.userId === req.userId);
  if (alreadyRated) { res.status(400).json({ message: 'You have already rated this summary' }); return; }
  const user = users.find(u => u.id === req.userId);
  const rating: Rating = {
    id: uuidv4(), value: Number(value),
    userId: req.userId, username: user?.username || 'Unknown',
    summaryId: summary.id, createdAt: new Date().toISOString(),
  };
  summary.ratings.push(rating);
  res.status(201).json({ message: 'Rating submitted', rating });
});

// ─── User Profile Route ───────────────────────────────────────────────────────
app.get('/api/users/profile', authenticate, (req: any, res) => {
  const userSummaries = summaries
    .filter(s => s.authorId === req.userId)
    .map(summaryToResponse);
  const activity: any[] = [];
  summaries.forEach(s => {
    s.ratings.filter(r => r.userId === req.userId).forEach(r => {
      activity.push({ _id: r.id, value: r.value, summary: { _id: s.id, title: s.title }, createdAt: r.createdAt });
    });
  });
  activity.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json({ summaries: userSummaries, activity });
});

// ─── Get all courses for filter dropdown ─────────────────────────────────────
app.get('/api/courses', (_req, res) => {
  const courses = [...new Set(summaries.map(s => s.courseName))];
  res.json(courses);
});

app.listen(PORT, () => {
  console.log(`\n✅ LectureNotes Hub backend running at http://localhost:${PORT}`);
  console.log('📦 Using fast in-memory store — no MongoDB download needed!\n');
});
