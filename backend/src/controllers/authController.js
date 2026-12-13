import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function makeToken(user) {
  return jwt.sign(
    { id: user._id, name: user.name, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );
}

function safeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
  };
}

export async function registerUser(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const cleanName = (name || '').trim();

    if (!cleanName || !/^[A-Za-z ]+$/.test(cleanName)) {
      return res.status(400).json({
        message: 'Name must contain alphabetic characters and spaces only (no numbers).'
      });
    }

    if (!email || !password || password.length < 8) {
      return res.status(400).json({
        message: 'Enter a valid email and a password of at least 8 characters.'
      });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(409).json({ message: 'Email already registered.' });
    }

    const user = await User.create({
      name: cleanName,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      role: 'user'
    });

    res.status(201).json({ token: makeToken(user), user: safeUser(user) });
  } catch (err) {
    if (err.name === 'ValidationError' || err.code === 121) {
      return res.status(400).json({
        message: 'Validation failed: Name must contain letters and spaces only.'
      });
    }
    next(err);
  }
}

export async function loginUser(req, res, next) {
  try {
    const user = await User.findOne({ email: (req.body.email || '').toLowerCase() });
    if (!user || !(await bcrypt.compare(req.body.password || '', user.passwordHash))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    res.json({ token: makeToken(user), user: safeUser(user) });
  } catch (err) {
    next(err);
  }
}