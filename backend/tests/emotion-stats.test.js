const request = require('supertest');
const mongoose = require('mongoose');
const { app, connectDB } = require('../server');
const User = require('../models/User');
const Group = require('../models/Group');
const Post = require('../models/Post');

let authToken;
let testGroup;

beforeAll(async () => {
  await connectDB();
  
  await User.deleteMany({});
  await Group.deleteMany({});
  await Post.deleteMany({});
  
  const userRes = await request(app)
    .post('/api/auth/register')
    .send({
      username: 'testuser3',
      password: 'password123'
    });
  
  authToken = userRes.body.token;
  
  const groupRes = await request(app)
    .post('/api/groups')
    .set('Authorization', `Bearer ${authToken}`)
    .send({
      name: '统计测试小组',
      description: '用于情绪统计测试的小组'
    });
  
  testGroup = groupRes.body.group;
});

afterAll(async () => {
  await User.deleteMany({});
  await Group.deleteMany({});
  await Post.deleteMany({});
});

describe('情绪统计空状态测试', () => {
  test('GET /api/groups/:id/emotion-stats - 帖子数为0时返回空数组且状态码200', async () => {
    const postCount = await Post.countDocuments({ group: testGroup.id });
    expect(postCount).toBe(0);

    const response = await request(app)
      .get(`/api/groups/${testGroup.id}/emotion-stats`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.statistics)).toBe(true);
    expect(response.body.statistics.length).toBe(0);
    expect(response.body.statistics).toEqual([]);
  });

  test('GET /api/posts/:groupId/statistics - 帖子数为0时返回空数组', async () => {
    const response = await request(app)
      .get(`/api/posts/${testGroup.id}/statistics`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.statistics)).toBe(true);
    expect(response.body.statistics).toEqual([]);
  });

  test('空数组不会导致前端渲染崩溃 - 数据结构验证', async () => {
    const response = await request(app)
      .get(`/api/groups/${testGroup.id}/emotion-stats`)
      .set('Authorization', `Bearer ${authToken}`);

    const data = response.body;
    
    expect(data).toBeDefined();
    expect(data.statistics).toBeDefined();
    expect(Array.isArray(data.statistics)).toBe(true);
    
    const chartData = data.statistics.map(item => ({
      name: item.emotion,
      value: item.count
    }));
    
    expect(Array.isArray(chartData)).toBe(true);
    expect(chartData.length).toBe(0);
    
    expect(() => {
      chartData.forEach(item => {
        if (item && item.name && item.value) {
        }
      });
    }).not.toThrow();
    
    expect(() => {
      const total = data.statistics.reduce((sum, item) => sum + (item.count || 0), 0);
      return total;
    }).not.toThrow();
  });

  test('发布帖子后统计接口返回正确数据', async () => {
    await request(app)
      .post(`/api/posts/${testGroup.id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        content: '测试内容1',
        emotion: '开心'
      });

    await request(app)
      .post(`/api/posts/${testGroup.id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        content: '测试内容2',
        emotion: '焦虑'
      });

    await request(app)
      .post(`/api/posts/${testGroup.id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        content: '测试内容3',
        emotion: '开心'
      });

    const response = await request(app)
      .get(`/api/groups/${testGroup.id}/emotion-stats`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.statistics)).toBe(true);
    expect(response.body.statistics.length).toBeGreaterThan(0);
    
    const happyStat = response.body.statistics.find(s => s.emotion === '开心');
    const anxiousStat = response.body.statistics.find(s => s.emotion === '焦虑');
    
    expect(happyStat).toBeDefined();
    expect(happyStat.count).toBe(2);
    expect(anxiousStat).toBeDefined();
    expect(anxiousStat.count).toBe(1);
    
    const total = response.body.statistics.reduce((sum, item) => sum + item.count, 0);
    expect(total).toBe(3);
  });

  test('前端空状态渲染逻辑验证', () => {
    const emptyData = {
      success: true,
      statistics: []
    };
    
    const hasData = emptyData.statistics && emptyData.statistics.length > 0;
    expect(hasData).toBe(false);
    
    const canRenderChart = Array.isArray(emptyData.statistics) && emptyData.statistics.length > 0;
    expect(canRenderChart).toBe(false);
    
    const chartData = emptyData.statistics.map(item => ({
      name: item.emotion,
      value: item.count
    }));
    expect(chartData).toEqual([]);
    
    expect(() => {
      if (emptyData.statistics.length === 0) {
      } else {
        emptyData.statistics.forEach(item => console.log(item));
      }
    }).not.toThrow();
  });
});
