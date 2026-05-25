const mongoose = require('mongoose');

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/mental-support-test');
  }
});

afterAll(async () => {
  await mongoose.connection.close();
});
