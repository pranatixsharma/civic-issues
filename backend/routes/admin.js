const express  = require('express');
const router   = express.Router();
const jwt      = require('jsonwebtoken');
const Admin    = require('../models/Admin');
const Issue    = require('../models/Issue');
const authMiddleware = require('../middleware/auth');

// POST /api/admin/login
router.post('/login', async (req, res) => {
  const { govEmail, password, state } = req.body;
  try {
    const admin = await Admin.findOne({ govEmail, state });
    if (!admin) return res.status(401).json({ message: 'Invalid credentials' });

    const match = await admin.comparePassword(password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { id: admin._id, state: admin.state, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );
    res.json({ token, admin: { govEmail: admin.govEmail, state: admin.state } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/issues
router.get('/issues', authMiddleware, async (req, res) => {
  const { tag, status, sort } = req.query;
  const filter = {};
  if (tag)    filter.tag = tag;
  if (status) filter.status = status;

  try {
    const issues = await Issue.find(filter)
      .sort(sort === 'upvotes' ? { upvotes: -1 } : { createdAt: -1 });
    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/admin/issues/:id/status
router.put('/issues/:id/status', authMiddleware, async (req, res) => {
  const { status } = req.body;
  const allowed = ['Reported','In Progress','Resolved'];
  if (!allowed.includes(status))
    return res.status(400).json({ message: 'Invalid status value' });

  try {
    const issue = await Issue.findByIdAndUpdate(
      req.params.id, { status }, { new: true }
    );
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    res.json(issue);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;