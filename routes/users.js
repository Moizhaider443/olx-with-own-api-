import { Router } from 'express';
import bcrypt from 'bcryptjs';
import db from '../db.js';

const router = Router();

router.post('/add', (req, res) => {
  const { firstName, lastName, username, password, email } = req.body;

  if (!firstName || !lastName || !username || !password || !email) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE username = ? OR email = ?').get(username, email);
  if (existing) {
    return res.status(409).json({ message: 'Username or email already exists' });
  }

  const hashed = bcrypt.hashSync(password, 10);
  const result = db.prepare(
    'INSERT INTO users (username, password, firstName, lastName, email) VALUES (?, ?, ?, ?, ?)'
  ).run(username, hashed, firstName, lastName, email);

  res.status(201).json({
    id: result.lastInsertRowid,
    username,
    firstName,
    lastName,
    email,
    image: '',
  });
});

export default router;
