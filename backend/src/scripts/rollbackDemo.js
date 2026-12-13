import 'dotenv/config';
import mongoose from 'mongoose';
import Complaint from '../models/Complaint.js';
import Activity from '../models/Activity.js';
import User from '../models/User.js';
await mongoose.connect(process.env.MONGODB_URI);
const user = await User.findOne({ email:'user@demo.com' });
const id = new mongoose.Types.ObjectId();
const session = await mongoose.startSession();
try {
  await session.withTransaction(async () => {
    await Complaint.create([{ _id:id, title:'Rollback test complaint', description:'This record should be rolled back during the demonstration.', category:'Other', priority:'Low', status:'Open', createdBy:user._id }], { session });
    await Activity.create([{ complaintId:id, actorId:user._id, action:'Rollback test' }], { session });
    throw new Error('Intentional failure to demonstrate rollback');
  });
} catch (e) { console.log('Expected transaction abort:', e.message); }
console.log('Complaint exists after rollback:', Boolean(await Complaint.findById(id)));
await session.endSession(); await mongoose.disconnect();
