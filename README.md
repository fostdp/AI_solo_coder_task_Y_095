# 在线心理支持小组平台

一个基于 Node.js + Express + MongoDB + React 的在线心理支持小组平台。

## 功能特性

- 🔐 用户注册登录（JWT 认证）
- 👥 创建私密小组并生成唯一邀请码
- 🔑 通过邀请码加入小组
- 📝 匿名发布带有情绪标签的文本日记
- 📊 查看组内帖子流和情绪分布饼图
- 🎭 完全匿名，API 不泄露用户 ID

## 技术栈

### 后端
- Node.js + Express
- MongoDB + Mongoose
- JWT 认证
- bcryptjs 密码加密
- nanoid 邀请码生成

### 前端
- React 18
- React Router
- Axios
- Recharts（图表库）

## 快速开始

### 环境要求
- Node.js >= 14.0.0
- MongoDB >= 4.0

### 1. 启动 MongoDB
确保本地 MongoDB 服务正在运行，默认端口 27017。

### 2. 安装后端依赖
```bash
cd backend
npm install
```

### 3. 启动后端服务
```bash
npm start
```
后端服务将在 http://localhost:5000 运行

### 4. 安装前端依赖
```bash
cd frontend
npm install
```

### 5. 启动前端服务
```bash
npm start
```
前端服务将在 http://localhost:3000 运行

## API 接口

### 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息

### 小组接口
- `POST /api/groups` - 创建小组
- `POST /api/groups/join` - 通过邀请码加入小组
- `GET /api/groups/my` - 获取我加入的小组列表
- `GET /api/groups/:id` - 获取小组详情

### 帖子接口
- `GET /api/posts/emotions` - 获取可用情绪标签
- `POST /api/posts/:groupId` - 发布日记
- `GET /api/posts/:groupId` - 获取小组帖子列表
- `GET /api/posts/:groupId/statistics` - 获取小组情绪统计

## 项目结构

```
.
├── backend/
│   ├── models/          # 数据模型
│   │   ├── User.js      # 用户模型
│   │   ├── Group.js     # 小组模型
│   │   └── Post.js      # 帖子模型
│   ├── routes/          # 路由
│   │   ├── auth.js      # 认证路由
│   │   ├── groups.js    # 小组路由
│   │   └── posts.js     # 帖子路由
│   ├── middleware/      # 中间件
│   │   └── auth.js      # JWT 认证中间件
│   ├── server.js        # 服务器入口
│   ├── .env             # 环境变量
│   └── package.json
└── frontend/
    ├── src/
    │   ├── context/     # React Context
    │   ├── pages/       # 页面组件
    │   ├── utils/       # 工具函数
    │   ├── App.js       # 主应用组件
    │   └── index.js     # 入口文件
    └── package.json
```

## 隐私保护设计

1. **匿名发布**：帖子 API 返回结果不包含任何用户标识信息
2. **邀请码唯一**：使用 nanoid 生成全局唯一的 8 位邀请码
3. **数据隔离**：只能查看自己所在小组的内容
4. **密码加密**：使用 bcryptjs 对用户密码进行哈希存储

## 情绪标签

支持 8 种情绪标签：
- 焦虑、平静、开心、悲伤
- 愤怒、恐惧、希望、孤独
