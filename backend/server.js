require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const container = require('./config/container');
const { protect } = require('./middleware/auth');
const errorHandler = require('./middleware/errors/errorHandler');

const authRoutesFactory = require('./routes/auth');
const groupRoutesFactory = require('./routes/groups');
const postRoutesFactory = require('./routes/posts');

const app = express();

app.use(cors());
app.use(express.json());

const connectDB = async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/mental-support');
  }
};

connectDB()
  .then(() => console.log('MongoDB 连接成功'))
  .catch(err => console.error('MongoDB 连接失败:', err));

const authRoutes = authRoutesFactory(container.cradle);
const groupRoutes = groupRoutesFactory(container.cradle);
const postRoutes = postRoutesFactory(container.cradle);

app.use('/api/auth', authRoutes);
app.use('/api/groups', protect, groupRoutes);
app.use('/api/posts', protect, postRoutes);

app.get('/', (req, res) => {
  res.json({ message: '在线心理支持小组平台 API' });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`服务器运行在端口 ${PORT}`);
  });
}

module.exports = { app, connectDB, container };
