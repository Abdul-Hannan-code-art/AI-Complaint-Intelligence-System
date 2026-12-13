import mongoose from 'mongoose';
import Complaint from '../models/Complaint.js';
import Activity from '../models/Activity.js';
import { analyzeComplaint, similarity } from '../services/ai.js';

export async function getComplaints(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const filter = req.user.role === 'admin' ? {} : { createdBy: req.user.id };

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const [items, total] = await Promise.all([
      Complaint.find(filter)
        .select('title category priority status department version createdAt createdBy')
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Complaint.countDocuments(filter)
    ]);

    res.json({
      items,
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit))
    });
  } catch (err) {
    next(err);
  }
}

export async function createComplaint(req, res, next) {
  const session = await mongoose.startSession();
  try {
    const { title, description, department } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required.' });
    }

    const ai = analyzeComplaint(title, description);
    let created;

    await session.withTransaction(async () => {
      const docs = await Complaint.create(
        [
          {
            title,
            description,
            department: department || 'General',
            ...ai,
            createdBy: req.user.id
          }
        ],
        { session }
      );
      created = docs[0];

      await Activity.create(
        [
          {
            complaintId: created._id,
            actorId: req.user.id,
            action: 'Complaint submitted',
            details: 'Created with local AI analysis inside ACID transaction.'
          }
        ],
        { session }
      );
    });

    const similar = await Complaint.find({
      _id: { $ne: created._id },
      category: created.category
    })
      .select('title category priority status')
      .limit(100)
      .lean();

    const matches = similar
      .map((x) => ({
        ...x,
        similarity: similarity(`${title} ${description}`, x.title)
      }))
      .filter((x) => x.similarity >= 15)
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 3);

    res.status(201).json({ complaint: created, similar: matches });
  } catch (err) {
    next(err);
  } finally {
    await session.endSession();
  }
}

export async function updateComplaintStatus(req, res, next) {
  try {
    const allowed = ['Open', 'In Progress', 'Resolved', 'Rejected'];
    if (!allowed.includes(req.body.status)) {
      return res.status(400).json({ message: 'Invalid status.' });
    }

    const currentVersion = Number(req.body.version);
    if (Number.isNaN(currentVersion)) {
      return res.status(400).json({ message: 'Valid document version is required for concurrency control.' });
    }

    const updated = await Complaint.findOneAndUpdate(
      { _id: req.params.id, version: currentVersion },
      { $set: { status: req.body.status }, $inc: { version: 1 } },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(409).json({
        message: 'Conflict: This complaint was updated by someone else. Refresh and try again.'
      });
    }

    await Activity.create({
      complaintId: updated._id,
      actorId: req.user.id,
      action: 'Status changed',
      details: req.body.status
    });

    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function getSimilarComplaints(req, res, next) {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }
    if (req.user.role !== 'admin' && String(complaint.createdBy) !== req.user.id) {
      return res.sendStatus(403);
    }

    const candidates = await Complaint.find({
      _id: { $ne: complaint._id },
      category: complaint.category
    })
      .select('title category priority status')
      .limit(100)
      .lean();

    const ranked = candidates
      .map((x) => ({
        ...x,
        similarity: similarity(`${complaint.title} ${complaint.description}`, x.title)
      }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 5);

    res.json(ranked);
  } catch (err) {
    next(err);
  }
}
