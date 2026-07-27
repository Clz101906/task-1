import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// GET /api/subjects
router.get('/', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT code, name, grade_range AS gradeRange FROM subjects ORDER BY id ASC'
    );

    res.json({ subjects: rows });
  } catch (error) {
    console.error('GET /api/subjects failed:', error);
    res.status(500).json({ error: 'Failed to fetch subjects' });
  }
});

export default router;
