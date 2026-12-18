const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const seed = require('./data/seed.json');
const DB_FILE = path.join(__dirname, 'data', 'db.json');
const SECRET = process.env.JWT_SECRET || 'change-this-secret';
const PORT = process.env.PORT || 3000;

const app = express();
app.use(cors());
app.use(express.json());

// ---------- tiny JSON database ----------
const load = () => { try { return JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch { return { users: [], orders: [], bookings: [] }; } };
const save = d => fs.writeFileSync(DB_FILE, JSON.stringify(d, null, 2));

// ---------- auth helpers ----------
const hashPw = (pw, salt = crypto.randomBytes(16).toString('hex')) =>
  salt + ':' + crypto.scryptSync(pw, salt, 32).toString('hex');
const checkPw = (pw, stored) => {
  const [salt, h] = stored.split(':');
  return crypto.timingSafeEqual(Buffer.from(hashPw(pw, salt).split(':')[1], 'hex'), Buffer.from(h, 'hex'));
};
const sign = payload => {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return body + '.' + crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
};
const verify = token => {
  const [body, sig] = (token || '').split('.');
  if (!body || !sig) return null;
  const good = crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
  if (sig !== good) return null;
  const p = JSON.parse(Buffer.from(body, 'base64url').toString());
  return p.exp > Date.now() ? p : null;
};
const auth = (req, res, next) => {
  const p = verify((req.headers.authorization || '').replace('Bearer ', ''));
  if (!p) return res.status(401).json({ error: 'Please login again' });
  req.user = p; next();
};
const publicUser = u => ({ id: u.id, name: u.name, phone: u.phone });
const session = u => ({ token: sign({ id: u.id, exp: Date.now() + 7 * 864e5 }), user: publicUser(u) });

// ---------- routes ----------
app.get('/', (_, res) => res.json({ ok: true, name: 'KisanMart API' }));

app.post('/api/register', (req, res) => {
  const { name, phone, password } = req.body || {};
  if (!name || !/^\d{10}$/.test(phone || '') || (password || '').length < 4)
    return res.status(400).json({ error: 'Enter name, 10-digit phone and password (min 4)' });
  const db = load();
  if (db.users.find(u => u.phone === phone)) return res.status(409).json({ error: 'Phone already registered' });
  const u = { id: Date.now(), name, phone, password: hashPw(password) };
  db.users.push(u); save(db);
  res.json(session(u));
});

app.post('/api/login', (req, res) => {
  const { phone, password } = req.body || {};
  const u = load().users.find(x => x.phone === phone);
  if (!u || !checkPw(password || '', u.password)) return res.status(401).json({ error: 'Wrong phone or password' });
  res.json(session(u));
});

app.get('/api/products', (_, res) => res.json(seed.products));
app.get('/api/reels', (_, res) => res.json(seed.reels));
app.get('/api/rentals', (_, res) => res.json(seed.rentals));

app.post('/api/orders', auth, (req, res) => {
  const { items, address } = req.body || {};
  if (!Array.isArray(items) || !items.length || !address) return res.status(400).json({ error: 'Cart and address required' });
  let total = 0; const lines = [];
  for (const it of items) {
    const p = seed.products.find(x => x.id === it.id);
    const qty = Math.max(1, parseInt(it.qty) || 1);
    if (!p) return res.status(400).json({ error: 'Invalid product' });
    total += p.price * qty; lines.push({ id: p.id, name: p.name.en, qty, price: p.price });
  }
  const db = load();
  const order = { id: 'ORD' + Date.now(), userId: req.user.id, items: lines, total, address, payment: 'COD', status: 'Placed', at: new Date().toISOString() };
  db.orders.push(order); save(db);
  res.json({ order });
});
app.get('/api/orders', auth, (req, res) => res.json(load().orders.filter(o => o.userId === req.user.id)));

app.post('/api/rentals/book', auth, (req, res) => {
  const { rentalId, from, to, village, phone } = req.body || {};
  const r = seed.rentals.find(x => x.id === rentalId);
  const days = Math.round((new Date(to) - new Date(from)) / 864e5) + 1;
  if (!r || !village || !phone || !(days >= 1)) return res.status(400).json({ error: 'Fill all booking details correctly' });
  const db = load();
  const booking = { id: 'BK' + Date.now(), userId: req.user.id, rentalId, machine: r.name.en, from, to, days, total: days * r.perDay, village, phone, status: 'Requested' };
  db.bookings.push(booking); save(db);
  res.json({ booking });
});

app.listen(PORT, () => console.log('KisanMart API running on port ' + PORT));
