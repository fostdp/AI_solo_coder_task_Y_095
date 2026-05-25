const { createContainer, asClass, asValue } = require('awilix');
const User = require('../models/User');
const Group = require('../models/Group');
const Post = require('../models/Post');

const AuthService = require('../services/AuthService');
const GroupService = require('../services/GroupService');
const PostService = require('../services/PostService');

const container = createContainer();

container.register({
  UserModel: asValue(User),
  GroupModel: asValue(Group),
  PostModel: asValue(Post),
  
  authService: asClass(AuthService).singleton(),
  groupService: asClass(GroupService).singleton(),
  postService: asClass(PostService).singleton()
});

module.exports = container;
