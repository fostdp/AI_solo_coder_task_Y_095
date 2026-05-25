const mongoose = require('mongoose');
const { customAlphabet } = require('nanoid');

const nanoid = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 8);

const groupSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, '请输入小组名称'],
    trim: true,
    maxlength: [50, '小组名称不能超过50个字符']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [200, '小组描述不能超过200个字符']
  },
  inviteCode: {
    type: String,
    unique: true,
    required: true
  },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

groupSchema.statics.generateUniqueInviteCode = async function(maxRetries = 10) {
  for (let i = 0; i < maxRetries; i++) {
    const code = nanoid();
    const exists = await this.findOne({ inviteCode: code });
    if (!exists) {
      return code;
    }
  }
  throw new Error('生成唯一邀请码失败，请稍后重试');
};

groupSchema.pre('save', async function(next) {
  if (this.isNew && !this.inviteCode) {
    this.inviteCode = await this.constructor.generateUniqueInviteCode();
  }
  next();
});

module.exports = mongoose.model('Group', groupSchema);
