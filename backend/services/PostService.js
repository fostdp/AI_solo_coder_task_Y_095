const validEmotions = ['焦虑', '平静', '开心', '悲伤', '愤怒', '恐惧', '希望', '孤独'];

class PostService {
  constructor({ PostModel, GroupModel }) {
    this.PostModel = PostModel;
    this.GroupModel = GroupModel;
  }

  getValidEmotions() {
    return validEmotions;
  }

  async createPost(userId, groupId, content, emotion) {
    if (!validEmotions.includes(emotion)) {
      const error = new Error('无效的情绪标签');
      error.statusCode = 400;
      throw error;
    }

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

    await this.PostModel.create({
      content,
      emotion,
      group: groupId,
      author: userId
    });

    const lastPost = await this.PostModel.findOne({ group: groupId, author: userId })
      .sort({ createdAt: -1 })
      .select('-author -__v');

    return this.sanitizePost(lastPost);
  }

  async getGroupPosts(groupId, userId, page = 1, limit = 20) {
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

    const posts = await this.PostModel.find({ group: groupId })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-author -__v');

    const total = await this.PostModel.countDocuments({ group: groupId });

    return {
      posts: posts.map(post => this.sanitizePost(post)),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async getEmotionStatistics(groupId, userId) {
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

    const statistics = await this.PostModel.aggregate([
      { $match: { group: group._id } },
      { $group: { _id: '$emotion', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const result = Array.isArray(statistics)
      ? statistics.map(item => ({
          emotion: item._id,
          count: item.count
        }))
      : [];

    return result;
  }

  sanitizePost(post) {
    return {
      id: post._id,
      content: post.content,
      emotion: post.emotion,
      createdAt: post.createdAt
    };
  }
}

module.exports = PostService;
