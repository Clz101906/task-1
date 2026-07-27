# 高中学科知识 AI 网站（MVP）

## 启动

1. 启动 MySQL（主机端口 `3307`，避免与其他 MySQL 冲突）：

```bash
docker compose up -d
```

2. 建表（首次）：

```bash
docker exec -i subject_ai_mysql mysql -u subject_user -psubject_pass subject_ai < sql/init.sql
```

3. 配置环境变量：

```bash
cp .env.example .env
```

在 `.env` 里填写 DeepSeek 密钥：

```bash
DEEPSEEK_API_KEY=sk-你的密钥
```

4. 安装并启动：

```bash
npm install
npm start
```

浏览器打开：http://localhost:3000

## API

- `GET /api/subjects`
- `POST /api/chat`
- `GET /api/history?limit=5`

API Key 只放在后端 `.env`，不要写进 `public/`。
