const { customAlphabet } = require('nanoid');

const nanoid = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 8);

class GroupService {
  constructor({ GroupModel }) {
    this.GroupModel = GroupModel;
  }

  async generateUniqueInviteCode(maxRetries = 10) {
    for (let i = 0; i < maxRetries; i++) {
      const code = nanoid();
      const exists = await this.GroupModel.findOne({ inviteCode: code });
      if (!exists) {
        return code;
      }
    }
    const error = new Error('生成唯一邀请码失败，请稍后重试');
    error.statusCode = 500;
    throw error;
  }

  async createGroup(userId, name, description) {
    const inviteCode = await this.generateUniqueInviteCode();
    
    const group = await this.GroupModel.create({
      name,
      description,
      creator: userId,
      members: [userId],
      inviteCode
    });

    return this.sanitizeGroup(group);
  }

  async joinGroup(userId, inviteCode) {
    const group = await this.GroupModel.findOne({ 
      inviteCode: inviteCode.toUpperCase() 
    });

    if (!group) {
      const error = new Error('邀请码无效');
      error.statusCode = 404;
      throw error;
    }

    if (group.members.includes(userId)) {
      const error = new Error('您已经是该小组成员');
      error.statusCode = 400;
      throw error;
    }

    group.members.push(userId);
    await group.save();

    return this.sanitizeGroup(group);
  }

  async getUserGroups(userId) {
    const groups = await this.GroupModel.find({ members: userId })
      .sort({ createdAt: -1 });
    
    return groups.map(group => this.sanitizeGroup(group));
  }

  async getGroupById(groupId, userId) {
    const group = await this.GroupModel.findById(groupId);
    
    if (!group) {
      const error = new Error('小组不存在');
      error.statusCode = 404;
      throw error;
    }

    if (!group.members.includes(userId)) {
      const error = new Error('您不是该小组成员');
      error.statusCode = 403;
      throw error;
    }

    return this.sanitizeGroup(group);
  }

  async isGroupMember(groupId, userId) {
    const group = await this.GroupModel.findById(groupId);
    if (!group) return false;
    return group.members.includes(userId);
  }

  sanitizeGroup(group) {
    return {
      id: group._id,
      name: group.name,
      description: group.description,
      inviteCode: group.inviteCode,
      memberCount: group.members.length,
      createdAt: group.createdAt
    };
  }
}

module.exports = GroupService;
