const express = require('express');
const router  = express.Router();
const Issue   = require('../models/Issue');
const { upload, uploadToCloudinary } = require('../config/cloudinary');

// GET /api/issues/nearby?lat=&lng=
router.get('/nearby', async (req, res) => {
  const { lat, lng } = req.query;
  if (!lat || !lng) return res.status(400).json({ message: 'lat and lng required' });

  try {
    const issues = await Issue.find({
      location: {
        $geoWithin: {
          $centerSphere: [[parseFloat(lng), parseFloat(lat)], 100 / 6378100]
        }
      }
    }).sort({ createdAt: -1 });
    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/issues
router.post('/', upload.single('image'), async (req, res) => {
  const { tag, description, landmark, lat, lng } = req.body;

  try {
    const duplicate = await Issue.findOne({
      tag,
      location: {
        $geoWithin: {
          $centerSphere: [[parseFloat(lng), parseFloat(lat)], 100 / 6378100]
        }
      }
    });

    if (duplicate) {
      return res.status(409).json({
        message: 'A similar issue already exists nearby. Please upvote it instead.',
        existingIssueId: duplicate._id
      });
    }

    // Upload image to Cloudinary if provided
    let imageUrl = '';
    if (req.file) {
      imageUrl = await uploadToCloudinary(req.file.buffer);
    }

    const issue = new Issue({
      tag, description, landmark,
      imageUrl,
      location: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] }
    });

    await issue.save();
    res.status(201).json(issue);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/issues/:id/upvote
router.put('/:id/upvote', async (req, res) => {
  try {
    const issue = await Issue.findByIdAndUpdate(
      req.params.id,
      { $inc: { upvotes: 1 } },
      { new: true }
    );
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    res.json(issue);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;