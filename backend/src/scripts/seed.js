import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDatabase } from '../../config/db.js';
import User from '../models/User.js';
import Complaint from '../models/Complaint.js';
import { seedDatabase } from '../../../database/seed/seed.js';

await connectDatabase();
await seedDatabase({
  User,
  Complaint,
  hashPassword: bcrypt.hash
});
await mongoose.disconnect();
