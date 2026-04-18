# 冲动消费冷静器 (Anti-Impulse Buy)

> 为你的钱包踩一脚刹车 🛑

一款基于 AI 的理性消费决策工具。用户输入想买的商品、价格和月薪，AI 会通过经济学思维（打工时间折算、机会成本分析）和灵魂拷问，生成一份结构化的"冷静报告"，帮助用户在冲动消费前冷静下来。

## 产品截图

输入商品信息 → AI 分析 → 获得包含打工折算、机会成本、灵魂拷问、冲动指数的完整报告

## 技术栈

| 层级 | 技术选型 | 说明 |
|------|---------|------|
| 前端框架 | Next.js 16 (App Router) | React 服务端渲染 + 客户端交互 |
| 样式方案 | Tailwind CSS v4 | 原子化 CSS，快速构建 UI |
| 组件库 | shadcn/ui | 可定制的高质量 React 组件 |
| 图标 | lucide-react | 轻量矢量图标库 |
| AI 集成 | Vercel AI SDK + OpenAI | 结构化 JSON 输出（generateObject） |
| 数据校验 | Zod | 前后端类型安全的 Schema 定义 |
| 部署 | Vercel | 零配置部署，全球 CDN |

## 项目结构

```
├── app/
│   ├── layout.tsx          # 全局布局（字体、元信息）
│   ├── page.tsx            # 主页面（表单 + 结果展示）
│   ├── globals.css         # 全局样式 + shadcn 主题变量
│   └── api/
│       └── evaluate/
│           └── route.ts    # AI 评估接口（POST）
├── components/ui/          # shadcn/ui 组件
├── lib/utils.ts            # 工具函数
└── .env.local              # 环境变量（需自行创建）
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

创建 `.env.local` 后，按下面两种方式任选其一：

#### 方案 A：OpenAI 官方

```
OPENAI_API_KEY=sk-your-openai-key
OPENAI_MODEL=gpt-4o-mini
```

#### 方案 B：OpenAI 兼容接口（如 DeepSeek）

```
OPENAI_COMPATIBLE_BASE_URL=https://api.deepseek.com/v1
OPENAI_COMPATIBLE_API_KEY=sk-your-deepseek-key
OPENAI_COMPATIBLE_MODEL=deepseek-chat
```

你也可以用 DeepSeek 的快捷变量（等价于上面兼容变量）：

```
DEEPSEEK_API_KEY=sk-your-deepseek-key
DEEPSEEK_MODEL=deepseek-chat
# 可选，默认就是 https://api.deepseek.com/v1
DEEPSEEK_BASE_URL=https://api.deepseek.com/v1
```

### 3. 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000) 查看效果。

## 核心功能

### 输入模块
- 商品名称（必填）
- 预期价格（必填，单位：元）
- 月薪（选填，默认 8000 元）
- 内置热门商品快捷按钮，一键填入体验

### AI 分析报告（4 个维度）

1. **打工折算** — 将价格换算为需要工作的天数/小时数
2. **机会成本** — 展示同等金额的替代消费场景
3. **灵魂拷问** — 3 个针对性的反思问题
4. **冲动指数** — 0-100 的量化评分 + 可视化进度条 + 最终建议

### AI 接口设计

使用 Vercel AI SDK 的 `generateObject` 方法 + Zod Schema，确保：
- AI 返回严格结构化的 JSON（非自由文本解析）
- 前后端类型完全一致，零运行时解析错误
- Schema 自带字段描述，作为 prompt 的一部分引导 AI 输出

## 部署到 Vercel

1. 将代码推送到 GitHub 仓库
2. 在 [vercel.com](https://vercel.com) 导入项目
3. 在 Vercel 控制台的 Environment Variables 中添加 `OPENAI_API_KEY`
4. 点击 Deploy，完成

## 许可证

MIT
