# DevOps 部署指南

## 快速开始

### 使用 Docker Compose 一键部署

```bash
# 1. 复制环境变量配置
cp .env.example .env

# 2. 编辑 .env，修改 JWT_SECRET 为随机字符串

# 3. 启动所有服务
docker-compose up -d --build

# 4. 查看服务状态
docker-compose ps

# 5. 停止服务
docker-compose down
```

访问地址：
- 前端应用: http://localhost
- 后端 API: http://localhost:5000
- MongoDB: localhost:27017

### 本地开发

#### 后端开发

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

#### 前端开发

```bash
cd frontend
npm install
npm start
```

## 代码规范

### ESLint + Prettier

```bash
# 检查代码规范
npm run lint

# 自动修复规范问题
npm run lint:fix

# 格式化代码
npm run format

# 检查格式化
npm run format:check
```

### 推荐配置

VS Code 插件：
- ESLint
- Prettier - Code formatter

## CI/CD 流水线

### GitHub Actions 触发条件
- 推送到 `main` 或 `master` 分支
- 针对 `main` 或 `master` 的 Pull Request

### 流水线阶段

1. **Test Backend**
   - 代码规范检查 (ESLint)
   - 代码格式检查 (Prettier)
   - 单元测试 (Jest + Supertest)

2. **Test Frontend**
   - 代码规范检查 (ESLint)
   - 代码格式检查 (Prettier)
   - 构建验证

3. **Build Docker Images** (仅 main 分支)
   - 构建后端 Docker 镜像
   - 构建前端 Docker 镜像

## 环境变量

### 后端环境变量

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `PORT` | 后端服务端口 | 5000 |
| `MONGODB_URI` | MongoDB 连接字符串 | mongodb://localhost:27017/mental-support |
| `JWT_SECRET` | JWT 签名密钥 | - |
| `JWT_EXPIRE` | JWT 过期时间 | 7d |
| `NODE_ENV` | 运行环境 | development |

### Docker Compose 环境变量

在根目录 `.env` 文件中配置：
- `JWT_SECRET` - 必需，生产环境请使用强随机密钥

## 容器架构

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Nginx (80)    │────▶│  Backend (5000) │────▶│  MongoDB (27017)│
│  前端静态资源   │     │   API 服务      │     │   数据存储      │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

### 服务说明

- **mongodb**: MongoDB 6.0，数据持久化到 named volume
- **backend**: Node.js 18 Alpine，生产环境依赖
- **frontend**: Nginx Alpine，托管构建后的 React 静态文件，反向代理 /api 到后端

## 生产部署建议

1. **使用 Docker Swarm 或 Kubernetes** 进行容器编排
2. **配置反向代理** 如 Traefik 或 Nginx Proxy Manager
3. **启用 HTTPS** 使用 Let's Encrypt
4. **配置监控** 使用 Prometheus + Grafana
5. **日志收集** 使用 ELK Stack 或 Loki
6. **定期备份** MongoDB 数据

## 故障排除

### 容器无法启动

```bash
# 查看日志
docker-compose logs backend
docker-compose logs frontend

# 重建容器
docker-compose up -d --force-recreate
```

### 数据库连接失败

确保 MongoDB 健康检查通过：
```bash
docker-compose ps mongodb
```

### 权限问题

```bash
# 修复 node_modules 权限
sudo chown -R $USER:$USER backend/node_modules
sudo chown -R $USER:$USER frontend/node_modules
```
