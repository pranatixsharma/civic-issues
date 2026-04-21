const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
  location: {
    type: { type: String, enum: ['Point'], required: true },
    coordinates: { type: [Number], required: true }
  },
  tag: {
    type: String,
    enum: ['Potholes','Broken street lights','Garbage dumping',
           'Water leakage','Road damage','Fallen trees','Other'],
    required: true
  },
  description: { type: String, required: true },
  landmark:    { type: String },
  imageUrl:    { type: String },
  upvotes:     { type: Number, default: 1 },
  status: {
    type: String,
    enum: ['Reported','In Progress','Resolved'],
    default: 'Reported'
  },
  createdAt: { type: Date, default: Date.now }
});

issueSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Issue', issueSchema);