import express from 'express';
import { Summary } from '../models/Summary';
import { Rating } from '../models/Rating';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { courseName, search, sort } = req.query;
    let query: any = {};
    
    if (courseName) query.courseName = courseName;
    if (search) query.title = { $regex: search, $options: 'i' };

    let summariesQuery = Summary.find(query).populate('author', 'username');
    
    if (sort === 'rating') {
      // Complex sorting could be done via aggregation, but keeping it simple for now
    } else {
      summariesQuery = summariesQuery.sort({ createdAt: -1 });
    }

    const summaries = await summariesQuery.exec();

    // Fetch ratings for these summaries to attach average rating
    const summariesWithRatings = await Promise.all(summaries.map(async (summary) => {
      const ratings = await Rating.find({ summary: summary._id });
      const avgRating = ratings.length > 0 ? ratings.reduce((acc, curr) => acc + curr.value, 0) / ratings.length : 0;
      
      return {
        ...summary.toObject(),
        averageRating: avgRating,
        totalRatings: ratings.length
      };
    }));

    if (sort === 'rating') {
      summariesWithRatings.sort((a, b) => b.averageRating - a.averageRating);
    }

    res.json(summariesWithRatings);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { title, courseName, lectureDate, content } = req.body;
    
    const summary = new Summary({
      title,
      courseName,
      lectureDate,
      content,
      author: req.user?.userId
    });

    await summary.save();
    res.status(201).json(summary);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const summary = await Summary.findById(req.params.id).populate('author', 'username');
    if (!summary) {
      res.status(404).json({ message: 'Summary not found' });
      return;
    }
    
    const ratings = await Rating.find({ summary: summary._id }).populate('user', 'username');
    const avgRating = ratings.length > 0 ? ratings.reduce((acc, curr) => acc + curr.value, 0) / ratings.length : 0;

    res.json({
      ...summary.toObject(),
      ratings,
      averageRating: avgRating,
      totalRatings: ratings.length
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:id/rate', authenticate, async (req: AuthRequest, res) => {
  try {
    const { value } = req.body;
    const summaryId = req.params.id;
    const userId = req.user?.userId;

    if (value < 1 || value > 5) {
      res.status(400).json({ message: 'Rating must be between 1 and 5' });
      return;
    }

    const existingRating = await Rating.findOne({ user: userId, summary: summaryId });
    if (existingRating) {
      res.status(400).json({ message: 'You have already rated this summary' });
      return;
    }

    const rating = new Rating({ value, user: userId, summary: summaryId });
    await rating.save();

    res.status(201).json(rating);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const summary = await Summary.findById(req.params.id);
    if (!summary) {
      res.status(404).json({ message: 'Summary not found' });
      return;
    }

    if (summary.author.toString() !== req.user?.userId) {
      res.status(403).json({ message: 'Not authorized' });
      return;
    }

    await Summary.deleteOne({ _id: req.params.id });
    await Rating.deleteMany({ summary: req.params.id });
    res.json({ message: 'Summary deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
