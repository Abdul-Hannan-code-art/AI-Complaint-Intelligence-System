import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../../config/db.js';
import { applyValidators } from '../../../database/schema/validators.js';
import { applyIndexes } from '../../../database/indexes/indexes.js';

await connectDatabase();
const db = mongoose.connection.db;
await applyValidators(db);
await applyIndexes(db);
await mongoose.disconnect();
