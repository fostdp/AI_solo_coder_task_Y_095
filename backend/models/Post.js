const mongoose = require('mongoose');

const validEmotions = ['焦虑', '平静', '开心', '悲伤', '愤怒', '恐惧', '希望', '孤独'];

const postSchema = new mongoose.Schema({
  content: {
    type: String,
    required: [true, '请输入日记内容'],
    trim: true,
    maxlength: [1000, '日记内容不能超过1000个字符']
  },
  emotion: {
    type: String,
    required: [true, '请选择情绪标签'],
    enum: validEmotions
  },
  group: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group',
    required: true
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    select: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

postSchema.statics.getValidEmotions = function() {
  return validEmotions;
};

module.exports = mongoose.model('Post', postSchema);
