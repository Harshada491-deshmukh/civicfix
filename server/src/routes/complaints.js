const router = require('express').Router();
const multer = require('multer');
const Complaint = require('../models/Complaint');
const { protect, optionalAuth, requireRole } = require('../middleware/auth');
const { STATUSES, CATEGORIES } = require('../constants');
const cloud = require('../utils/cloudinary');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) =>
    ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)
      ? cb(null, true)
      : cb(new Error('Only JPG, PNG or WebP photos are allowed.')),
});

const escapeRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isOfficer = (u) => u?.role === 'officer';

// List / search / filter. Public (powers the map and landing page); reporter identity only for officers.
router.get('/', optionalAuth, async (req, res) => {
  const { status, category, q, mine, sort = 'newest' } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 500);

  const filter = {};
  if (STATUSES.includes(status)) filter.status = status;
  if (CATEGORIES.includes(category)) filter.category = category;
  if (mine === 'true') {
    if (!req.user) return res.status(401).json({ message: 'Please sign in to continue.' });
    filter.reporter = req.user._id;
  }
  if (q && String(q).trim()) {
    const term = String(q).trim().slice(0, 60);
    const rx = new RegExp(escapeRx(term), 'i');
    filter.$or = [{ title: rx }, { description: rx }, { 'location.address': rx }, { category: rx }];
    const code = term.replace(/^cf-?/i, '');
    if (/^[0-9a-f]{6}$/i.test(code))
      filter.$or.push({ $expr: { $regexMatch: { input: { $toString: '$_id' }, regex: code + '$', options: 'i' } } });
  }

  const sortBy = { newest: { createdAt: -1 }, oldest: { createdAt: 1 }, status: { status: 1, createdAt: -1 } }[sort] || { createdAt: -1 };
  const total = await Complaint.countDocuments(filter);
  // Reporter identity is never exposed publicly – only officers get it.
  let query = Complaint.find(filter).select(isOfficer(req.user) ? '-history' : '-history -reporter').sort(sortBy).skip((page - 1) * limit).limit(limit);
  if (isOfficer(req.user)) query = query.populate('reporter', 'name email');
  const items = await query;
  res.json({ items, total, page, pages: Math.max(Math.ceil(total / limit), 1) });
});

router.get('/:id', optionalAuth, async (req, res) => {
  if (!/^[0-9a-f]{24}$/i.test(req.params.id)) return res.status(404).json({ message: 'Complaint not found.' });
  const c = await Complaint.findById(req.params.id).populate('reporter', 'name email');
  if (!c) return res.status(404).json({ message: 'Complaint not found.' });
  const out = c.toJSON();
  const owner = req.user && String(c.reporter._id) === String(req.user._id);
  if (isOfficer(req.user) || owner) out.reporter = { _id: c.reporter._id, name: c.reporter.name, ...(isOfficer(req.user) && { email: c.reporter.email }) };
  else delete out.reporter;
  out.isOwner = Boolean(owner);
  res.json(out);
});

router.post('/', protect, upload.single('photo'), async (req, res) => {
  const { title, description, category } = req.body;
  const lat = parseFloat(req.body.lat);
  const lng = parseFloat(req.body.lng);
  if (!req.file) return res.status(400).json({ message: 'Add a photo of the issue.' });
  if (!title || title.trim().length < 5) return res.status(400).json({ message: 'Title must be at least 5 characters.' });
  if (!description || description.trim().length < 10) return res.status(400).json({ message: 'Describe the issue in at least 10 characters.' });
  if (!CATEGORIES.includes(category)) return res.status(400).json({ message: 'Choose a valid category.' });
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180)
    return res.status(400).json({ message: 'Pick the issue location on the map.' });
  if (!cloud.isConfigured()) return res.status(503).json({ message: 'Photo storage is not configured on the server.' });

  let photo;
  try {
    photo = await cloud.uploadBuffer(req.file.buffer);
  } catch (e) {
    console.error('Cloudinary upload failed:', e.message);
    return res.status(502).json({ message: 'Photo upload failed. Please try again.' });
  }
  try {
    const c = await Complaint.create({
      title, description, category, photo,
      location: { lat, lng, address: req.body.address || '' },
      reporter: req.user._id,
      history: [{ status: 'Pending', note: 'Complaint submitted', by: req.user._id, byName: req.user.name, byRole: req.user.role }],
    });
    res.status(201).json(c);
  } catch (e) {
    await cloud.destroy(photo.publicId);
    throw e;
  }
});

// Officers only. Proof photo rules:
//   - moving a complaint to Resolved REQUIRES a proof photo (field "proof")
//   - any other status must NOT include a photo (those updates are review/progress notes only)
router.patch('/:id/status', protect, requireRole('officer'), upload.single('proof'), async (req, res) => {
  const { status, note = '' } = req.body || {};
  if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Choose a valid status.' });
  if (String(note).length > 500) return res.status(400).json({ message: 'Notes are limited to 500 characters.' });
  if (!/^[0-9a-f]{24}$/i.test(req.params.id)) return res.status(404).json({ message: 'Complaint not found.' });
  const c = await Complaint.findById(req.params.id);
  if (!c) return res.status(404).json({ message: 'Complaint not found.' });

  const becomingResolved = status === 'Resolved' && c.status !== 'Resolved';
  if (req.file && status !== 'Resolved')
    return res.status(400).json({ message: 'Proof photos can only be attached when marking a complaint Resolved.' });
  if (req.file && !becomingResolved)
    return res.status(400).json({ message: 'This complaint is already resolved and has its proof photo.' });
  if (becomingResolved && !req.file)
    return res.status(400).json({ message: 'Upload a photo showing the issue is fixed to mark it Resolved.' });
  if (c.status === status && !String(note).trim()) return res.status(400).json({ message: 'Change the status or add a note.' });
  if (req.file && !cloud.isConfigured()) return res.status(503).json({ message: 'Photo storage is not configured on the server.' });

  let proof;
  if (becomingResolved) {
    try {
      proof = await cloud.uploadBuffer(req.file.buffer);
    } catch (e) {
      console.error('Cloudinary proof upload failed:', e.message);
      return res.status(502).json({ message: 'Proof photo upload failed. Please try again.' });
    }
  }

  const entry = { status, note: String(note).trim(), by: req.user._id, byName: req.user.name, byRole: 'officer' };
  if (proof) entry.proof = proof;
  c.status = status;
  if (becomingResolved) {
    c.resolvedAt = new Date();
    c.resolutionProof = { ...proof, byName: req.user.name, at: c.resolvedAt };
  } else if (status !== 'Resolved') {
    c.resolvedAt = undefined;
    c.set('resolutionProof', undefined); // re-opened: proof stays in history as a record
  }
  c.history.push(entry);
  try {
    await c.save();
  } catch (e) {
    if (proof) await cloud.destroy(proof.publicId);
    throw e;
  }
  res.json(c);
});

module.exports = router;
