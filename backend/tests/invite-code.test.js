const request = require('supertest');
const mongoose = require('mongoose');
const { app, connectDB } = require('../server');
const User = require('../models/User');
const Group = require('../models/Group');
const Post = require('../models/Post');

let authToken;

beforeAll(async () => {
  await connectDB();
  
  await User.deleteMany({});
  await Group.deleteMany({});
  await Post.deleteMany({});
  
  const userRes = await request(app)
    .post('/api/auth/register')
    .send({
      username: 'testuser2',
      password: 'password123'
    });
  
  authToken = userRes.body.token;
});

afterAll(async () => {
  await User.deleteMany({});
  await Group.deleteMany({});
  await Post.deleteMany({});
});

describe('邀请码唯一性测试', () => {
  test('生成10000个邀请码，断言无重复', async () => {
    const inviteCodes = new Set();
    const batchSize = 100;
    const totalBatches = 100;
    
    console.log(`开始生成10000个邀请码（分批处理）...`);
    
    for (let batch = 0; batch < totalBatches; batch++) {
      const promises = [];
      
      for (let i = 0; i < batchSize; i++) {
        promises.push(
          request(app)
            .post('/api/groups')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
              name: `测试小组-${batch}-${i}`,
              description: `批量测试小组 ${batch}-${i}`
            })
        );
      }
      
      const results = await Promise.all(promises);
      
      results.forEach((res, idx) => {
        if (res.status !== 201) {
          console.error(`创建失败 [${batch}-${idx}]:`, res.body);
        }
        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.group.inviteCode).toBeDefined();
        
        const code = res.body.group.inviteCode;
        expect(code).toHaveLength(8);
        expect(inviteCodes.has(code)).toBe(false);
        inviteCodes.add(code);
      });
      
      if ((batch + 1) % 10 === 0) {
        console.log(`已完成 ${(batch + 1) * batchSize} 个，当前唯一码数量: ${inviteCodes.size}`);
      }
    }
    
    expect(inviteCodes.size).toBe(10000);
    console.log(`✅ 10000个邀请码全部唯一！`);
  }, 300000);

  test('直接测试generateUniqueInviteCode函数的唯一性', async () => {
    const codes = new Set();
    const iterations = 10000;
    
    console.log(`直接测试邀请码生成函数 ${iterations} 次...`);
    
    for (let i = 0; i < iterations; i++) {
      const code = await Group.generateUniqueInviteCode();
      expect(codes.has(code)).toBe(false);
      codes.add(code);
      
      if ((i + 1) % 2000 === 0) {
        console.log(`已生成 ${i + 1} 个，唯一码数量: ${codes.size}`);
      }
    }
    
    expect(codes.size).toBe(iterations);
    console.log(`✅ 函数测试通过，${iterations} 个邀请码全部唯一！`);
  }, 60000);

  test('邀请码格式验证 - 8位大写字母数字，无歧义字符', async () => {
    const code = await Group.generateUniqueInviteCode();
    
    expect(code).toMatch(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/);
    
    expect(code).not.toContain('I');
    expect(code).not.toContain('O');
    expect(code).not.toContain('0');
    expect(code).not.toContain('1');
  });

  test('数据库层面的唯一索引约束', async () => {
    const group1 = await Group.create({
      name: '唯一测试1',
      creator: new mongoose.Types.ObjectId(),
      members: [new mongoose.Types.ObjectId()]
    });
    
    const duplicateGroup = new Group({
      name: '唯一测试2',
      inviteCode: group1.inviteCode,
      creator: new mongoose.Types.ObjectId(),
      members: [new mongoose.Types.ObjectId()]
    });
    
    await expect(duplicateGroup.save()).rejects.toThrow();
  });
});
