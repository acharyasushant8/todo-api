require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Task = require('../models/Task');

const sampleTasks = [
  {
    title: 'Design database schema',
    description: 'Define the Task model with Mongoose',
    isCompleted: true,
    dueDate: new Date('2026-08-01'),
  },
  {
    title: 'Build REST endpoints',
    description: 'Implement POST, GET, PUT/PATCH, DELETE routes',
    isCompleted: false,
    dueDate: new Date('2026-08-10'),
  },
  {
    title: 'Write Postman collection',
    description: 'Export sample requests for all endpoints',
    isCompleted: false,
    dueDate: null,
  },
];

async function seed() {
  await connectDB();
  await Task.deleteMany({});
  const created = await Task.insertMany(sampleTasks);
  console.log(`[seed] Inserted ${created.length} sample tasks`);
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('[seed] Failed:', err);
  process.exit(1);
});
