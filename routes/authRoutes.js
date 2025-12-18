// routes/authRoutes.js
import express from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/user.js';

const router = express.Router();

router.get('/signup', (req, res) => res.render('signup'));

router.post('/signup', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.send('All fields required');
    const hash = await bcrypt.hash(password, 10);
    await User.create({ username, password: hash });
    res.redirect('/login');
  } catch (err) {
    res.status(500).send('Error signing up: ' + err.message);
  }
});

router.get('/login', (req, res) => res.render('login'));

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.send('User not found');
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.send('Invalid credentials');
    req.session.userId = user._id;
    res.redirect('/tasks');
  } catch (err) {
    res.status(500).send('Error logging in: ' + err.message);
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
});

export default router;
