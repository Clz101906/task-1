## 1. 基础设施与配置

- [x] 1.1 补充 `sql/init.sql`（subjects / qa_records 建表 + 三学科种子数据）
- [x] 1.2 更新 `.env.example`：PORT、DB_*、`DEEPSEEK_API_KEY`、DeepSeek base URL/model
- [x] 1.3 确认 `.gitignore` 忽略 `.env`、`node_modules`、`.DS_Store`
- [ ] 1.4 Git 提交：infra SQL + env 模板

## 2. DeepSeek 后端集成

- [x] 2.1 新增 `services/deepseek.js`：读环境变量、组装 prompt、调用 API、解析 JSON
- [x] 2.2 改造 `routes/chat.js`：优先 DeepSeek，成功后 `source=deepseek` 并写入 `qa_records`
- [x] 2.3 处理缺 key / 网络失败 / JSON 解析失败的明确错误响应
- [ ] 2.4 Git 提交：DeepSeek chat 集成

## 3. API 对齐与托管静态资源

- [x] 3.1 核对 `subjects` / `history` 响应字段与课堂约定一致
- [x] 3.2 `server.js` 托管 `public/` 静态前端
- [ ] 3.3 Git 提交：API 对齐 + static hosting

## 4. 学习前端

- [x] 4.1 创建 `public/index.html`：学科、年级、问题输入、答案区、历史区
- [x] 4.2 创建 `public/style.css`：清晰可读的单页布局
- [x] 4.3 创建 `public/app.js`：拉取 subjects、提交 chat、渲染结构化答案、刷新 history
- [x] 4.4 校验：前端不出现 API Key，不把 LocalStorage 当历史真源
- [ ] 4.5 Git 提交：learning frontend

## 5. 验收与说明

- [x] 5.1 本地跑通：compose → 建表 → `.env` 填 key → `npm start` → 浏览器完整提问闭环
- [x] 5.2 按 design 验收标准逐项自测并修问题
- [x] 5.3（可选）补充简短 README：启动步骤与 API Key 填写位置
- [ ] 5.4 Git 提交：验收修复 / README
