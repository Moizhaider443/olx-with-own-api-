import { Router } from 'express';
import db from '../db.js';
import auth from '../middleware/auth.js';

const router = Router();

router.get('/', (req, res) => {
  const limit = parseInt(req.query.limit) || 20;
  const skip = parseInt(req.query.skip) || 0;
  const rows = db.prepare(
    'SELECT p.*, u.username as sellerName FROM products p LEFT JOIN users u ON p.userId = u.id ORDER BY p.createdAt DESC LIMIT ? OFFSET ?'
  ).all(limit, skip);
  const total = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
  const products = rows.map(r => ({ ...r, images: r.thumbnail ? [r.thumbnail] : [] }));
  res.json({ products, total, skip, limit });
});

router.get('/search', (req, res) => {
  const q = req.query.q || '';
  const rows = db.prepare(
    "SELECT p.*, u.username as sellerName FROM products p LEFT JOIN users u ON p.userId = u.id WHERE p.title LIKE ? OR p.description LIKE ? OR p.category LIKE ? OR p.brand LIKE ? ORDER BY p.createdAt DESC"
  ).all(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
  const products = rows.map(r => ({ ...r, images: r.thumbnail ? [r.thumbnail] : [] }));
  res.json({ products, total: products.length });
});

router.get('/:id', (req, res) => {
  const product = db.prepare(
    'SELECT p.*, u.username as sellerName FROM products p LEFT JOIN users u ON p.userId = u.id WHERE p.id = ?'
  ).get(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  product.images = JSON.parse(product.images || '[]');
  res.json(product);
});

router.post('/add', auth, (req, res) => {
  const { title, description, price, category, brand } = req.body;
  if (!title || !description || !price || !category) {
    return res.status(400).json({ message: 'Title, description, price, and category are required' });
  }
  const result = db.prepare(
    'INSERT INTO products (title, description, price, category, brand, userId) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(title, description, price, category, brand || '', req.userId);

  res.status(201).json({
    id: result.lastInsertRowid,
    title,
    description,
    price,
    category,
    brand: brand || '',
    userId: req.userId,
    images: [],
  });
});

export default router;
