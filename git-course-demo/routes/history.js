import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// GET /api/history?limit=5
router.get('/', async (req, res) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 5, 1), 50);

    const [rows] = await pool.query(
      `SELECT
         id,
         subject_code AS subject,
         grade,
         question,
         answer_source AS source,
         created_at AS createdAt
       FROM qa_records
       ORDER BY id DESC
       LIMIT ?`,
      [limit]
    );

    res.json({ records: rows });
  } catch (error) {
    console.error('GET /api/history failed:', error);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

export default router;
