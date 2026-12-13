import Complaint from '../models/Complaint.js';

export async function getAnalyticsSummary(_req, res, next) {
  try {
    const [counts, byStatus, byCategory, recent, total] = await Promise.all([
      Complaint.aggregate([
        { $group: { _id: { category: '$category', status: '$status' }, count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Complaint.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Complaint.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Complaint.find()
        .select('title category priority status version createdAt')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      Complaint.countDocuments()
    ]);

    res.json({ total, counts, byStatus, byCategory, recent });
  } catch (err) {
    next(err);
  }
}
