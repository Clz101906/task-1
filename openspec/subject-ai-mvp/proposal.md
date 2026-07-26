## Why

高中生需要一个可练习的学科答疑 MVP：选学科与年级、提问、拿到结构化讲解，并能回看最近记录。课堂已有 Docker MySQL 与基础 API 骨架，现在要把「前端学习页 + DeepSeek 后端答疑 + MySQL 落库 + Git 小步提交」打通，验证完整学习闭环。

## What Changes

- 在 `class 10/git-course-demo` 落地高中学科知识 AI 网站 MVP
- 前端支持学科（数学/英语/物理）、年级（高一/高二/高三）、问题输入、结构化答案展示、最近 5 条历史
- 后端提供并完善 `GET /api/subjects`、`POST /api/chat`、`GET /api/history`
- `POST /api/chat` 经后端调用 DeepSeek，返回 `summary`、`knowledgePoints`、`steps`、`example`、`reminder`
- 每次答疑写入 MySQL `qa_records`；学科数据来自 `subjects`
- 使用 Docker Compose 启动 MySQL；补充建表 SQL、`.env.example`、`.gitignore`
- API Key 仅放后端环境变量，不出现在前端；不做登录注册；不保存学生敏感个人信息
- 每完成一个小目标用 Git 提交一次

## Capabilities

### New Capabilities

- `subjects-api`: 学科列表查询与前端学科/年级选择所需数据
- `chat-qa`: 提问入口、DeepSeek 结构化答疑、写入 `qa_records`
- `qa-history`: 最近问答历史查询与前端展示
- `learning-frontend`: 学习页 UI（选择、提问、答案、历史）
- `mysql-infra`: Docker Compose、建表 SQL、环境变量与忽略规则
- `deepseek-integration`: 后端 DeepSeek 调用封装、密钥配置与失败降级策略

### Modified Capabilities

（无——本项目为课堂新变更，无既有主规格需修改）

## Impact

- **代码目录**：`class 10/git-course-demo/`（前后端、SQL、环境模板）
- **OpenSpec**：`openspec/changes/subject-ai-mvp/`
- **依赖**：Express、mysql2、DeepSeek API（OpenAI 兼容）；Docker MySQL 8
- **数据**：`subjects`、`qa_records`；历史以服务端为准，不依赖 LocalStorage 存核心记录
- **不做**：登录注册、付费、学生敏感信息采集、前端直连 AI
