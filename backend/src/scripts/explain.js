import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../../config/db.js';
import { runExplainBenchmark } from '../../../database/queries/explain.js';

await connectDatabase();
await runExplainBenchmark(mongoose.connection.db);
await mongoose.disconnect();
