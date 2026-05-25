const request = require('supertest');
const mongoose = require('mongoose');
const { app, connectDB } = require('../server');
const User = require('../models/User');
const Group = require('../models/Group');
const Post = require('../models/Post');

let authToken;
let testUser;
let testGroup;

beforeAll(async () => {
  await connectDB();
  
  await User.deleteMany({});
  await Group.deleteMany({});
  await Post.deleteMany({});
  
  const userRes = await request(app)
    .post('/api/auth/register')
    .send({
      username: 'testuser',
      password: 'password123'
    });
  
  authToken = userRes.body.token;
  testUser = userRes.body.user;
  
  const groupRes = await request(app)
    .post('/api/groups')
    .set('Authorization', `Bearer ${authToken}`)
    .send({
      name: '测试小组',
      description: '用于测试的小组'
    });
  
  testGroup = groupRes.body.group;
});

afterAll(async () => {
  await User.deleteMany({});
  await Group.deleteMany({});
  await Post.deleteMany({});
});

describe('匿名发帖测试', () => {
  test('POST /api/posts/:groupId - 响应体不包含userId字段，且author为匿名别名', async () => {
    const response = await request(app)
      .post(`/api/posts/${testGroup.id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        content: '这是一条测试日记',
        emotion: '平静'
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.post).toBeDefined();
    
    expect(response.body.post.userId).toBeUndefined();
    expect(response.body.post.authorId).toBeUndefined();
    expect(response.body.post.user).toBeUndefined();
    expect(response.body.post.creator).toBeUndefined();
    
    expect(response.body.post.author).toBeUndefined();
    expect(response.body.post.authorName).toBeUndefined();
    
    const forbiddenKeys = ['userId', 'author', 'authorId', 'user', 'creator', 'authorName'];
    forbiddenKeys.forEach(key => {
      expect(response.body.post).not.toHaveProperty(key);
    });
    
    expect(response.body.post.id).toBeDefined();
    expect(response.body.post.content).toBe('这是一条测试日记');
    expect(response.body.post.emotion).toBe('平静');
    expect(response.body.post.createdAt).toBeDefined();
    
    const allKeys = Object.keys(response.body.post);
    const safeKeys = ['id', 'content', 'emotion', 'createdAt'];
    allKeys.forEach(key => {
      expect(safeKeys).toContain(key);
    });
  });

  test('GET /api/posts/:groupId - 帖子列表不包含任何用户标识', async () => {
    await request(app)
      .post(`/api/posts/${testGroup.id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        content: '第二条测试日记',
        emotion: '开心'
      });

    const response = await request(app)
      .get(`/api/posts/${testGroup.id}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.posts)).toBe(true);
    expect(response.body.posts.length).toBeGreaterThan(0);
    
    response.body.posts.forEach(post => {
      expect(post.userId).toBeUndefined();
      expect(post.author).toBeUndefined();
      expect(post.authorId).toBeUndefined();
      expect(post.user).toBeUndefined();
      expect(post.creator).toBeUndefined();
      
      expect(post.id).toBeDefined();
      expect(post.content).toBeDefined();
      expect(post.emotion).toBeDefined();
      expect(post.createdAt).toBeDefined();
    });
  });

  test('数据库中存储的帖子包含author字段但API不返回', async () => {
    const dbPosts = await Post.find({ group: testGroup.id });
    expect(dbPosts.length).toBeGreaterThan(0);
    
    dbPosts.forEach(post => {
      expect(post.author).toBeDefined();
      expect(post.author.toString()).toBe(testUser.id);
    });
  });
});
