# 测试套件说明

本测试套件用于验证三个核心功能：

## 运行测试

```bash
cd backend
npm install
npm test
```

## 测试文件说明

### 1. `anonymous-post.test.js` - 匿名发帖测试

**测试用例：**
- ✅ `POST /api/posts/:groupId` 响应体不包含 `userId`, `author`, `authorId`, `user`, `creator` 等任何用户标识字段
- ✅ `GET /api/posts/:groupId` 帖子列表不包含任何用户标识
- ✅ 数据库中确实存储了 `author` 字段但 API 不返回

**验证点：**
- 响应状态码 201
- `post` 对象包含 `id`, `content`, `emotion`, `createdAt`
- `post` 对象不包含任何用户相关字段

### 2. `invite-code.test.js` - 邀请码唯一性测试

**测试用例：**
- ✅ 通过 API 创建 10000 个小组，收集邀请码断言无重复（分批处理，5分钟超时）
- ✅ 直接调用 `generateUniqueInviteCode` 函数生成 10000 个码，断言无重复
- ✅ 邀请码格式验证：8位大写字母数字，无歧义字符（不含 I, O, 0, 1）
- ✅ 数据库唯一索引约束验证

**验证点：**
- Set 集合大小等于生成数量
- 邀请码匹配正则 `/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/`
- 重复邀请码会触发 MongoDB 唯一索引错误

### 3. `emotion-stats.test.js` - 情绪统计空状态测试

**测试用例：**
- ✅ `GET /api/groups/:id/emotion-stats` 帖子数为0时返回空数组 `[]` 且状态码 200
- ✅ `GET /api/posts/:groupId/statistics` 同样返回空数组
- ✅ 空数组数据结构验证，确保前端不会崩溃
- ✅ 发布帖子后统计接口返回正确数据
- ✅ 前端空状态渲染逻辑模拟验证

**验证点：**
- 响应状态码 200
- `statistics` 是数组且长度为 0
- 对空数组执行 `map`, `reduce`, `forEach` 等操作不会抛出异常
- 前端条件判断 `if (data.statistics.length === 0)` 可以正确触发空状态

## API 兼容性说明

新增兼容路由：
- `GET /api/groups/:id/emotion-stats` - 情绪统计接口（与原有 `/api/posts/:groupId/statistics` 功能一致）

## 测试环境

- 测试数据库：`mental-support-test`（独立于开发数据库）
- 测试框架：Jest + Supertest
- 超时设置：30秒（邀请码测试单独设置5分钟）
