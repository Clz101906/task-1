## Context

Class 10 课堂项目「高中学科知识 AI 网站」已有：

- `docker-compose.yml` 启动 MySQL
- Express 骨架：`GET /api/subjects`、`POST /api/chat`（当前 mock）、`GET /api/history`
- 课堂文档要求接入 DeepSeek、补齐前端、SQL、环境模板，并用 Git 小步提交

约束：API Key 不能进前端；不做登录；核心历史以 MySQL 为准。

## Goals / Non-Goals

**Goals:**

- 打通前端学习页 → 后端三接口 → DeepSeek → MySQL 落库
- 返回并展示结构化答疑字段
- 提供可复制的 `.env.example`、建表 SQL、`.gitignore`
- 实现路径清晰，便于每次小目标一次 Git commit

**Non-Goals:**

- 登录注册、权限、多租户
- 学生敏感个人信息采集
- 前端直连 DeepSeek
- LocalStorage 作为历史真实来源
- 付费、题库、多页面复杂 CMS

## Decisions

### 1. 目录与运行方式

**选择**：继续在 `class 10/git-course-demo` 内做单体仓库：Express 后端 + 静态前端（`public/`）。

**理由**：课堂已在该目录完成 Git/Docker 练习；一个 `npm start` 同时提供 API 与页面，减少配置负担。

**备选**：前后端分仓——对课堂过重。

### 2. 文件结构（目标）

```
class 10/git-course-demo/
├── docker-compose.yml
├── sql/
│   └── init.sql              # 建表 + subjects 种子
├── .env.example              # DB + DEEPSEEK_API_KEY + PORT
├── .gitignore
├── package.json
├── server.js                 # Express 入口，托管 public/
├── db.js
├── services/
│   └── deepseek.js           # DeepSeek 调用与 JSON 解析
├── routes/
│   ├── subjects.js
│   ├── chat.js               # 调 DeepSeek 后写 qa_records
│   └── history.js
└── public/
    ├── index.html
    ├── style.css
    └── app.js                # 只请求 /api/*
```

### 3. DeepSeek 接入

**选择**：后端用 OpenAI 兼容 HTTP API（DeepSeek base URL），密钥读 `DEEPSEEK_API_KEY`（仅 `.env`）。

**填写位置**：复制 `.env.example` → `.env`，设置：

```bash
DEEPSEEK_API_KEY=sk-你的密钥
```

前端任何文件都不出现该变量。

**Prompt**：要求模型只输出 JSON，字段固定为 summary、knowledgePoints、steps、example、reminder；把 subject、grade、question 写入 system/user prompt。

**失败策略**：网络/解析失败返回 502/500；可选开发态 mock，但响应 `source` 必须诚实标注（`deepseek` 或 `mock`）。

### 4. 数据模型

沿用已建表结构：

- `subjects(code, name, grade_range, ...)`
- `qa_records(subject_code, grade, question, answer_json, answer_source, created_at, ...)`

`answer_json` 存完整结构化答案；history 列表不返回整段 answer，只返回摘要字段以保持接口轻量。

### 5. 前端交互

单页：学科下拉（来自 `/api/subjects`）、年级固定三档、问题文本框、提交按钮、答案区、历史列表（启动与提交成功后刷新 `/api/history?limit=5`）。

### 6. Git 提交粒度建议

1. infra：SQL + env 模板确认  
2. deepseek service + chat 改真实调用  
3. frontend 静态页  
4. polish / README 验收说明  

## Risks / Trade-offs

- [DeepSeek 不稳定或额度不足] → 明确错误提示；课堂可临时切 mock 但需改 `source`
- [本机 3306 端口冲突] → compose 映射改为 `3307:3306` 并同步 `.env`
- [模型不按 JSON 输出] → 强约束 prompt + 解析失败重试/报错，避免脏数据入库
- [API Key 误提交] → `.gitignore` 忽略 `.env`；只用 `.env.example` 进仓库

## Migration Plan

1. `docker compose up -d`，执行 `sql/init.sql`（若表已存在可跳过）
2. 配置 `.env` 中的 DB 与 `DEEPSEEK_API_KEY`
3. `npm install && npm start`
4. 浏览器打开 `http://localhost:3000` 验收

回滚：停服务；数据在 Docker volume，可按需 `docker compose down`（注意是否删 volume）。

## Open Questions

- DeepSeek 模型名课堂统一用哪个（例如 `deepseek-chat`）？默认按官方聊天模型。
- chat 失败时是否允许自动 mock 兜底？默认否，避免学生误以为已接通 AI。

## 验收标准

1. 能选数学/英语/物理与高一/高二/高三并提交问题  
2. 前端只打后端接口，Network 中无 DeepSeek 域名与 API Key  
3. `/api/chat` 返回五段结构化字段，且 `qa_records` 新增一行  
4. 刷新后历史仍显示最近记录，且来自 `/api/history`  
5. 仓库含 `docker-compose.yml`、建表 SQL、`.env.example`、`.gitignore`  
6. 无登录注册；无学生敏感信息字段  
7. 关键过程可按小目标对应多次 Git commit
