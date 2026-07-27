import { Router } from 'express';
import pool from '../db.js';
import { generateAnswer } from '../services/deepseek.js';

const router = Router();

// POST /api/chat
router.post('/', async (req, res) => {
  try {
    const { subject, grade, question } = req.body || {};

    if (!subject || !grade || !question) {
      return res.status(400).json({
        error: 'subject, grade, and question are required',
      });
    }

    const answer = await generateAnswer({ subject, grade, question });
    const source = 'deepseek';

    const [result] = await pool.query(
      `INSERT INTO qa_records (subject_code, grade, question, answer_json, answer_source)
       VALUES (?, ?, ?, ?, ?)`,
      [subject, grade, question, JSON.stringify(answer), source]
    );

    res.json({
      id: result.insertId,
      source,
      answer,
    });
  } catch (error) {
    console.error('POST /api/chat failed:', error);

    if (error.code === 'MISSING_API_KEY') {
      return res.status(500).json({
        error: 'DeepSeek API key missing. Set DEEPSEEK_API_KEY in .env',
      });
    }

    if (
      error.code === 'DEEPSEEK_HTTP_ERROR' ||
      error.code === 'DEEPSEEK_EMPTY' ||
      error.code === 'DEEPSEEK_PARSE_ERROR'
    ) {
      return res.status(502).json({
        error: 'DeepSeek failed to generate a valid answer',
        detail: error.detail || error.message,
      });
    }

    res.status(500).json({ error: 'Failed to create chat answer' });
  }
});

export default router;
