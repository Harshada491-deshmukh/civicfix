const router = require('express').Router();
const User = require('../models/User');
const { protect, signToken } = require('../middleware/auth');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

router.post('/register', async (req, res) => {
  const { name, email, password, inviteCode } = req.body || {};
  if (!name || name.trim().length < 2) return res.status(400).json({ message: 'Enter your full name.' });
  if (!EMAIL.test(email || '')) return res.status(400).json({ message: 'Enter a valid email address.' });
  if (!password || password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters.' });

  let role = 'citizen';
  if (inviteCode) {
    if (!process.env.OFFICER_INVITE_CODE || inviteCode !== process.env.OFFICER_INVITE_CODE)
      return res.status(403).json({ message: 'That officer invite code is not valid.' });
    role = 'officer';
  }
  if (await User.exists({ email: email.toLowerCase().trim() }))
    return res.status(409).json({ message: 'An account with this email already exists.' });

  const user = await User.create({ name, email, password, role });
  res.status(201).json({ token: signToken(user), user });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  const user = await User.findOne({ email: String(email || '').toLowerCase().trim() }).select('+password');
  if (!user || !(await user.matches(String(password || ''))))
    return res.status(401).json({ message: 'Incorrect email or password.' });
  res.json({ token: signToken(user), user });
});

router.get('/me', protect, (req, res) => res.json({ user: req.user }));

module.exports = router;
