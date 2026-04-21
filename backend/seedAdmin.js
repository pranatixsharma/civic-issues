require('dotenv').config();
const mongoose = require('mongoose');
const Admin    = require('./models/Admin');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  
  // Check if admin already exists
  const existing = await Admin.findOne({ govEmail: 'admin@gov.in' });
  if (existing) {
    console.log('Admin already exists, skipping seed.');
    process.exit();
  }

  const admin = new Admin({
    govEmail: 'admin@gov.in',
    password: 'admin123',
    state: 'Delhi'
  });
  await admin.save();
  console.log('Admin seeded:', admin.govEmail);
  process.exit();
}

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});