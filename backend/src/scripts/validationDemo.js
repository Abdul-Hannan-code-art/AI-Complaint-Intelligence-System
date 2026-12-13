import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
await mongoose.connect(process.env.MONGODB_URI);
const user = await User.findOne({email:'user@demo.com'});
try {
  await mongoose.connection.db.collection('complaints').insertOne({
    title:'Bad', description:'too short', category:'Imaginary', priority:'Extreme',
    status:'Open', createdBy:user._id
  });
  console.log('Unexpected: invalid document was accepted. Check validator setup.');
} catch (e) { console.log('SUCCESS: invalid insert rejected by MongoDB validator:', e.message); }
await mongoose.disconnect();
