# Anki-Lite | 面试私教极客版

Anki-Lite 是一个极度轻量、专注且强大的“AI 护航版”面试复习系统。它利用大模型进行了“智能出题”与“严苛打分”，并将此套评分机制接入传统 SM-2 记忆算法，用作个人专属的学习调度中心。

## ✨ 核心特性

- **多维能力生成引擎**: 支持自动基于提供的【知识领域】生成三种类型的卡片（原理底层、算法手撕、系统设计方案）。
- **最严酷的面试判分员**: 摒弃了由自己点击（“简单/模糊/忘记”）的主观判断，系统强求进行手打开放式作答，并交由大模型依据边界值、时间复杂度、架构拆解进行苛刻评估（给出1-5的 Score）。
- **SM-2 调度算法与动态 AI 教练**: 依靠 AI 每日扫描错题与历史评估，提供“休息日”、“轻松日”防疲劳规划。
- **Modern Minimal 审美**: 以全屏暗夜模式、Glassmorphism 为主调的专注 UI 视觉设计。

## 🛠 技术栈
- **Framework**: Next.js 15 (App Router) + TypeScript
- **Styling**: Tailwind CSS + Lucide Icons
- **Database**: Prisma ORM + local SQLite (零服务部署，下载即用)
- **AI Core**: Vercel AI SDK (兼容标准的 OpenAI 格式服务，推荐使用 `gpt-4o`, `claude-3-5-sonnet` 或同级别基座)

---

## 🚀 快速启动

### 1. 环境准备与依赖安装
确保您的环境拥有 Node.js 18+，然后在项目根目录下运行：
```bash
npm install
```

### 2. 数据库迁移 (SQLite)
由于使用的是本地单文件数据库，请直接运行 Prisma 的推送命令生成本地结构：
```bash
npx prisma db push
npx prisma generate
```

### 3. 配置核心环境变量
由于项目包含大模型调用逻辑，请在根目录下新建 `.env` 文件，并提供您的自有大模型 API Key。系统默认采用了兼容 OpenAI 的请求格式：
```env
OPENAI_API_KEY="your-api-key-here"
# 如果使用了第三方聚合网关或国产套壳模型（如DeepSeek），可配置 Base_URL:
# OPENAI_BASE_URL="https://api.deepseek.com/v1"
```

> **注意：** 在初始 MVP Schema 设计中，`dev.db` 同样被以脱离 `.env` 直连的方式硬编码在了 `schema.prisma` 之中。

### 4. 启动开发服务器
```bash
npm run dev
```
随后打开 `http://localhost:3000` 进入极客世界。

---

## 🎨 系统架构与数据流介绍
1. **Topic Studio**: 创建某个宏大的知识域（比如：Redis 架构），通过对话框启动 AI 题目生成器。生成器将基于 Topic 描述为您埋入具有挑战性的卡片。
2. **Focus Room (打分舱)**: 每日打卡的复习核心。系统将抽调 `nextReviewDate` 早于今日的所有题目。提交思考后，大模型的严苛打分结果将直接映射到 SM-2 中：
   - 1-2 分：判断为重来，打回起始跨度（1天）。
   - 3-5 分：依据完美程度扩展下一次见面的时间跨度（Ease Factor 计算）。
3. **Dashboard (控制台)**: 将显示全局剩余量以及 AI 基于最近 50 次答题日志出具的“趋势突破建议”。
