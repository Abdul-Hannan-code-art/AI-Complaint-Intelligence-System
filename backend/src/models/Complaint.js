import mongoose from 'mongoose';

const complaintSchema = new mongoose.Schema({
  title: { type: String, required: true, minlength: 5, maxlength: 120 },
  description: { type: String, required: true, minlength: 10, maxlength: 3000 },
  category: { type: String, required: true, enum: ['IT & Network','Facilities','Academics','Transport','Security','Other'] },
  priority: { type: String, required: true, enum: ['Low','Medium','High','Urgent'] },
  status: { type: String, enum: ['Open','In Progress','Resolved','Rejected'], default: 'Open' },
  department: { type: String, default: 'General' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  aiSummary: { type: String, default: '' },
  version: { type: Number, default: 0 }
}, { timestamps: true });

complaintSchema.index({ status: 1 });
complaintSchema.index({ category: 1, priority: 1, createdAt: -1 });
complaintSchema.index({ createdBy: 1, createdAt: -1 });

export default mongoose.model('Complaint', complaintSchema);
