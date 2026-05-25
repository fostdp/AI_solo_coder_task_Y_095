const jwt = require('jsonwebtoken');

class AuthService {
  constructor({ UserModel }) {
    this.UserModel = UserModel;
  }

  async register(username, password) {
    const existingUser = await this.UserModel.findOne({ username });
    if (existingUser) {
      const error = new Error('用户名已存在');
      error.statusCode = 400;
      throw error;
    }

    const user = await this.UserModel.create({ username, password });
    
    const token = this.generateToken(user._id);
    
    return {
      token,
      user: {
        id: user._id,
        username: user.username
      }
    };
  }

  async login(username, password) {
    const user = await this.UserModel.findOne({ username }).select('+password');
    if (!user) {
      const error = new Error('用户名或密码错误');
      error.statusCode = 401;
      throw error;
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      const error = new Error('用户名或密码错误');
      error.statusCode = 401;
      throw error;
    }

    const token = this.generateToken(user._id);
    
    return {
      token,
      user: {
        id: user._id,
        username: user.username
      }
    };
  }

  generateToken(userId) {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE || '7d'
    });
  }

  verifyToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return null;
    }
  }

  async getUserById(userId) {
    return this.UserModel.findById(userId);
  }
}

module.exports = AuthService;
