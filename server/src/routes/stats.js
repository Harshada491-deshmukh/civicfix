const router = require('express').Router();
const Complaint = require('../models/Complaint');
const User = require('../models/User');

router.get('/', async (_req, res) => {
  const since = new Date(Date.now() - 30 * 864e5);
  const [byStatus, byCategory, avg, last30, citizens, recentlyResolved] = await Promise.all([
    Complaint.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
    Complaint.aggregate([{ $group: { _id: '$category', n: { $sum: 1 } } }, { $sort: { n: -1 } }]),
    Complaint.aggregate([
      { $match: { status: 'Resolved', resolvedAt: { $exists: true } } },
      { $group: { _id: null, hours: { $avg: { $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 36e5] } } } },
    ]),
    Complaint.countDocuments({ createdAt: { $gte: since } }),
    User.countDocuments({ role: 'citizen' }),
    Complaint.find({ status: 'Resolved' }).sort({ resolvedAt: -1 }).limit(3).select('title category photo resolutionProof location resolvedAt createdAt'),
  ]);
  const count = (s) => byStatus.find((x) => x._id === s)?.n || 0;
  const total = byStatus.reduce((a, b) => a + b.n, 0);
  res.json({
    total,
    pending: count('Pending'),
    inProgress: count('In Progress'),
    resolved: count('Resolved'),
    resolutionRate: total ? Math.round((count('Resolved') / total) * 100) : 0,
    avgResolutionHours: avg[0] ? Math.round(avg[0].hours * 10) / 10 : null,
    last30Days: last30,
    citizens,
    byCategory: byCategory.map((c) => ({ category: c._id, count: c.n })),
    recentlyResolved,
  });
});

module.exports = router;
