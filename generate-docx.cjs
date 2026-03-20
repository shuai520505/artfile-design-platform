const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, HeadingLevel, AlignmentType, WidthType, BorderStyle, ShadingType, VerticalAlign, PageOrientation } = require('docx');
const fs = require('fs');

// 创建文档内容数组
const children = [];

// === 封面页 ===
children.push(
  new Paragraph({ heading: HeadingLevel.TITLE, style: "Title", children: [new TextRun("画档Artfile C2C设计交易平台")] }),
  new Paragraph({ heading: HeadingLevel.TITLE, style: "Title", children: [new TextRun("技术方案")] }),
  new Paragraph({ children: [new TextRun("")] }),
  new Paragraph({ children: [new TextRun("")] }),
  new Paragraph({ style: "Body", children: [new TextRun("版本: 1.0")] }),
  new Paragraph({ style: "Body", children: [new TextRun("日期: 2026年3月15日")] }),
  new Paragraph({ style: "Body", children: [new TextRun("编制: Sisyphus AI Agent")] }),
  new Paragraph({ children: [new TextRun("")] }),
  new Paragraph({ children: [new TextRun("")] }),
  new Paragraph({ children: [new TextRun("")] }),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun("机密文档 - 仅供内部使用", { italics: true, color: "666666" })] }),
  new Paragraph({ children: [new PageBreak()] })
);

// === 目录 ===
children.push(
  new Paragraph({ heading: HeadingLevel.HEADING_1, style: "Heading1", children: [new TextRun("目录")] }),
  new Paragraph({ children: [new TextRun("")] }),
  new Paragraph({ style: "Body", children: [
    new TextRun("1. 核心技术架构".padEnd(40, " ")),
    new TextRun("1")
  ]}),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [
    new TextRun("1.1 系统架构概览".padEnd(35, " ")),
    new TextRun("1")
  ]}),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [
    new TextRun("1.2 数据层设计".padEnd(35, " ")),
    new TextRun("2")
  ]}),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [
    new TextRun("1.3 后端核心模块".padEnd(35, " ")),
    new TextRun("2")
  ]}),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [
    new TextRun("1.4 前端架构".padEnd(35, " ")),
    new TextRun("3")
  ]}),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [
    new TextRun("1.5 特色功能模块：风格模型中心".padEnd(35, " ")),
    new TextRun("4")
  ]}),
  new Paragraph({ children: [new PageBreak()] })
);

// === 第1章 ===
children.push(
  new Paragraph({ heading: HeadingLevel.HEADING_1, style: "Heading1", children: [new TextRun("1. 核心技术架构")] }),
  
  new Paragraph({ heading: HeadingLevel.HEADING_2, style: "Heading2", children: [new TextRun("1.1 系统架构概览")] }),
  new Paragraph({ style: "Body", children: [new TextRun("前后端分离架构（SPA + RESTful API）")] }),
  new Paragraph({ style: "Body", children: [new TextRun("• 前端: React 19 + TypeScript + Vite 7 + React Router DOM 7")] }),
  new Paragraph({ style: "Body", children: [new TextRun("• 后端: Node.js + Express + TypeScript")] }),
  new Paragraph({ style: "Body", children: [new TextRun("• 数据库: PostgreSQL (Supabase/Railway) with Row Level Security (RLS)")] }),
  new Paragraph({ style: "Body", children: [new TextRun("• 认证: JWT (access token + refresh token)")] }),
  new Paragraph({ style: "Body", children: [new TextRun("• 文件存储: 本地 uploads/ 目录（生产环境需替换为对象存储）")] }),
  
  new Paragraph({ heading: HeadingLevel.HEADING_2, style: "Heading2", children: [new TextRun("1.2 数据层设计")] }),
  new Paragraph({ style: "Body", children: [new TextRun("14张核心表结构（已完整定义于 FULL_DATABASE_SCHEMA.sql）:")] }),
  new Paragraph({ style: "Body", children: [new TextRun("• 用户认证: users, designers, refresh_tokens")] }),
  new Paragraph({ style: "Body", children: [new TextRun("• 交易系统: orders, payments, reviews")] }),
  new Paragraph({ style: "Body", children: [new TextRun("• 内容管理: artworks, uploads, notifications, reports")] }),
  new Paragraph({ style: "Body", children: [new TextRun("• 特色功能: style_models, generated_artworks, style_model_ratings")] }),
  new Paragraph({ style: "Body", children: [new TextRun("• 系统: admin, credit_transactions")] }),
  
  new Paragraph({ style: "Body", children: [new TextRun("安全策略:")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• RLS策略：用户仅能访问自身数据，设计师公开信息可读")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• 密码 bcrypt 加密（12轮）")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• JWT过期：access token 7天，refresh token 30天")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• 文件上传限制：10MB，仅允许图片格式（jpeg/png/gif/webp）")] }),
  
  new Paragraph({ heading: HeadingLevel.HEADING_2, style: "Heading2", children: [new TextRun("1.3 后端核心模块")] }),
  new Paragraph({ style: "Body", children: [new TextRun("目录结构:")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("api/src/")] }),
  new Paragraph({ style: "Body", indent: { left: 1440 }, children: [new TextRun("├── config/index.ts          # 环境配置（端口、数据库、CORS、JWT）")] }),
  new Paragraph({ style: "Body", indent: { left: 1440 }, children: [new TextRun("├── index.ts                 # 服务入口（中间件、路由注册")] }),
  new Paragraph({ style: "Body", indent: { left: 1440 }, children: [new TextRun("├── middleware/              # 中间件（auth, errorHandler）")] }),
  new Paragraph({ style: "Body", indent: { left: 1440 }, children: [new TextRun("├── controllers/             # 各功能控制器（10+个）")] }),
  new Paragraph({ style: "Body", indent: { left: 1440 }, children: [new TextRun("├── services/               # 业务逻辑层")] }),
  new Paragraph({ style: "Body", indent: { left: 1440 }, children: [new TextRun("├── routes/                 # 路由定义（14个模块）")] }),
  new Paragraph({ style: "Body", indent: { left: 1440 }, children: [new TextRun("└── types/                  # TypeScript类型定义")] }),
  
  new Paragraph({ style: "Body", children: [new TextRun("关键中间件:")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• helmet: 安全头部（CSP策略）")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• cors: 跨域支持（生产环境需限制origin")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• express-rate-limit: 限流（15分钟100次请求）")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• morgan: 请求日志")] }),
  
  new Paragraph({ heading: HeadingLevel.HEADING_2, style: "Heading2", children: [new TextRun("1.4 前端架构")] }),
  new Paragraph({ style: "Body", children: [new TextRun("目录结构:")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("src/")] }),
  new Paragraph({ style: "Body", indent: { left: 1440 }, children: [new TextRun("├── api.ts                  # 统一API请求封装（自动注入JWT）")] }),
  new Paragraph({ style: "Body", indent: { left: 1440 }, children: [new TextRun("├── App.tsx                 # 路由配置 + 全局布局（Navbar/Footer）")] }),
  new Paragraph({ style: "Body", indent: { left: 1440 }, children: [new TextRun("├── pages/                  # 页面组件（12个页面")] }),
  new Paragraph({ style: "Body", indent: { left: 2160 }, children: [new TextRun("│   ├── Home.tsx           # 首页（功能展示）")] }),
  new Paragraph({ style: "Body", indent: { left: 2160 }, children: [new TextRun("│   ├── Login.tsx          # 登录页")] }),
  new Paragraph({ style: "Body", indent: { left: 2160 }, children: [new TextRun("│   ├── Register.tsx       # 注册页")] }),
  new Paragraph({ style: "Body", indent: { left: 2160 }, children: [new TextRun("│   ├── Dashboard.tsx      # 工作台（功能总览")] }),
  new Paragraph({ style: "Body", indent: { left: 2160 }, children: [new TextRun("│   ├── Artworks.tsx       # 作品浏览")] }),
  new Paragraph({ style: "Body", indent: { left: 2160 }, children: [new TextRun("│   ├── StyleModelsPage.tsx# 风格模型中心（核心特色）")] }),
  new Paragraph({ style: "Body", indent: { left: 2160 }, children: [new TextRun("│   └── ...")] }),
  new Paragraph({ style: "Body", indent: { left: 1440 }, children: [new TextRun("└── components/             # 可复用组件（如导航、卡片）")] }),
  
  new Paragraph({ style: "Body", children: [new TextRun("技术栈:")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• 状态管理: Zustand（轻量级状态管理）")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• 路由: React Router DOM v7（基于File-based路由概念）")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• 样式: Tailwind CSS + 自定义CSS变量")] }),
  
  new Paragraph({ heading: HeadingLevel.HEADING_2, style: "Heading2", children: [new TextRun("1.5 特色功能模块：风格模型中心")] }),
  new Paragraph({ style: "Body", children: [new TextRun("技术实现:")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• 前端: StyleModelsPage.tsx, StyleModelGallery.tsx, StyleModelAnalytics.tsx, ArtworkGenerator.tsx")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• 后端: styleModelController.ts (10+个端点), styleModelService.ts")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• 外部API集成: https://trae-api-sg.mchost.guru（模拟AI生成）")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• 数据流: 模型训练 → 生成记录 → 评分系统 → 数据分析")] }),
  
  new Paragraph({ style: "Body", children: [new TextRun("核心功能:")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("1. 模型训练（上传5-20张作品训练专属风格）")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("2. AI作品生成（基于风格模型+提示词")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("3. 风格模型广场（公开模型浏览")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("4. 数据分析（生成统计、用户行为）")] }),
  
  new Paragraph({ children: [new PageBreak()] })
);

// === 第2章 ===
children.push(
  new Paragraph({ heading: HeadingLevel.HEADING_1, style: "Heading1", children: [new TextRun("2. 网页Web（前端详细设计")] }),
  
  new Paragraph({ heading: HeadingLevel.HEADING_2, style: "Heading2", children: [new TextRun("2.1 技术选型理由")] }),
  new Paragraph({ style: "Body", children: [new TextRun("技术选型表:")] }),
  
  // 技术选型表格
  new Table({
    columnWidths: [3000, 2000, 4000],
    margins: { top: 100, bottom: 100, left: 180, right: 180 },
    rows: [
      new TableRow({
        tableHeader: true,
        children: [
          new TableCell({
            width: { size: 3000, type: WidthType.DXA },
            borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } },
            shading: { fill: "4472C4", type: ShadingType.CLEAR },
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, style: "TableHeader", children: [new TextRun("技术")] })]
          }),
          new TableCell({
            width: { size: 2000, type: WidthType.DXA },
            borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } },
            shading: { fill: "4472C4", type: ShadingType.CLEAR },
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, style: "TableHeader", children: [new TextRun("版本")] })]
          }),
          new TableCell({
            width: { size: 4000, type: WidthType.DXA },
            borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } },
            shading: { fill: "4472C4", type: ShadingType.CLEAR },
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, style: "TableHeader", children: [new TextRun("选择理由")] })]
          })
        ]
      }),
      new TableRow({
        children: [
          new TableCell({
            width: { size: 3000, type: WidthType.DXA },
            borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } },
            children: [new Paragraph({ style: "Body", children: [new TextRun("React")] })]
          }),
          new TableCell({
            width: { size: 2000, type: WidthType.DXA },
            borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } },
            children: [new Paragraph({ alignment: AlignmentType.CENTER, style: "Body", children: [new TextRun("19.2.0")] })]
          }),
          new TableCell({
            width: { size: 4000, type: WidthType.DXA },
            borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } },
            children: [new Paragraph({ style: "Body", children: [new TextRun("最新稳定版，支持并发特性")] })]
          })
        ]
      }),
      new TableRow({
        children: [
          new TableCell({
            width: { size: 3000, type: WidthType.DXA },
            borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } },
            children: [new Paragraph({ style: "Body", children: [new TextRun("TypeScript")] })]
          }),
          new TableCell({
            width: { size: 2000, type: WidthType.DXA },
            borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } },
            children: [new Paragraph({ alignment: AlignmentType.CENTER, style: "Body", children: [new TextRun("5.9.3")] })]
          }),
          new TableCell({
            width: { size: 4000, type: WidthType.DXA },
            borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } },
            children: [new Paragraph({ style: "Body", children: [new TextRun("类型安全，提升开发体验")] })]
          })
        ]
      }),
      new TableRow({
        children: [
          new TableCell({
            width: { size: 3000, type: WidthType.DXA },
            borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } },
            children: [new Paragraph({ style: "Body", children: [new TextRun("Vite")] })]
          }),
          new TableCell({
            width: { size: 2000, type: WidthType.DXA },
            borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } },
            children: [new Paragraph({ alignment: AlignmentType.CENTER, style: "Body", children: [new TextRun("7.2.4")] })]
          }),
          new TableCell({
            width: { size: 4000, type: WidthType.DXA },
            borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } },
            children: [new Paragraph({ style: "Body", children: [new TextRun("极速启动，HMR，生产优化")] })]
          })
        ]
      }),
      new TableRow({
        children: [
          new TableCell({
            width: { size: 3000, type: WidthType.DXA },
            borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } },
            children: [new Paragraph({ style: "Body", children: [new TextRun("Tailwind CSS")] })]
          }),
          new TableCell({
            width: { size: 2000, type: WidthType.DXA },
            borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } },
            children: [new Paragraph({ alignment: AlignmentType.CENTER, style: "Body", children: [new TextRun("3.x")] })]
          }),
          new TableCell({
            width: { size: 4000, type: WidthType.DXA },
            borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } },
            children: [new Paragraph({ style: "Body", children: [new TextRun("工具类优先，快速样式开发")] })]
          })
        ]
      })
    ]
  }),
  
  new Paragraph({ heading: HeadingLevel.HEADING_2, style: "Heading2", children: [new TextRun("2.2 关键页面设计")] }),
  new Paragraph({ style: "Body", children: [new TextRun("首页 (/):")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• Hero区域：品牌标语 + CTA按钮")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• 功能网格：6大核心功能（AI生成、风格训练、档期管理、C2C共创、水印保护、数据分析）")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• 精选展示：案例展示区块")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• SEO优化：meta标签包含品牌名称")] }),
  
  new Paragraph({ style: "Body", children: [new TextRun("认证系统 (/login, /register):")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• 统一UI设计（card布局")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• 表单验证（邮箱格式、密码长度")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• 角色选择（用户/设计师")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• 测试账号快捷填充")] }),
  
  new Paragraph({ heading: HeadingLevel.HEADING_2, style: "Heading2", children: [new TextRun("2.3 用户体验优化")] }),
  new Paragraph({ style: "Body", children: [new TextRun("• PWA支持: Vite PWA插件，可安装到桌面")] }),
  new Paragraph({ style: "Body", children: [new TextRun("• 响应式设计: Tailwind断点系统，适配移动端/桌面端")] }),
  new Paragraph({ style: "Body", children: [new TextRun("• 加载状态: 按钮spinner、表单禁用")] }),
  new Paragraph({ style: "Body", children: [new TextRun("• 水印预览: 使用Jimp在服务端生成，前端实时显示")] }),
  new Paragraph({ style: "Body", children: [new TextRun("• 错误提示: 友好的中文错误消息")] }),
  
  new Paragraph({ children: [new PageBreak()] })
);

// === 第3章 ===
children.push(
  new Paragraph({ heading: HeadingLevel.HEADING_1, style: "Heading1", children: [new TextRun("3. 技术落地与技术成本")] }),
  
  new Paragraph({ heading: HeadingLevel.HEADING_2, style: "Heading2", children: [new TextRun("3.1 部署架构（推荐方案")] }),
  new Paragraph({ style: "Body", children: [new TextRun("服务选择:")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• Vercel: 前端托管（自动HTTPS、全球CDN、免费层")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• Render: 后端托管（自动部署、免费层含PostgreSQL")] }),
  new Paragraph({ style: "Body", indent: { left: 720 }, children: [new TextRun("• Supabase: PostgreSQL托管（免费层10K行RLS策略限制")] }),
  
  new Paragraph({ style: "Body", children: [new TextRun("成本估算（月）:")] }),
  new Table({
    columnWidths: [2000, 2000, 2000],
    margins: { top: 100, bottom: 100, left: 180, right: 180 },
    rows: [
      new TableRow({
        tableHeader: true,
        children: [
          new TableCell({
            width: { size: 2000, type: WidthType.DXA },
            borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } },
            shading: { fill: "4472C4", type: ShadingType.CLEAR },
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, style: "TableHeader", children: [new TextRun("服务")] })]
          }),
          new TableCell({
            width: { size: 2000, type: WidthType.DXA },
            borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } },
            shading: { fill: "4472C4", type: ShadingType.CLEAR },
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, style: "TableHeader", children: [new TextRun("免费层")] })]
          }),
          new TableCell({
            width: { size: 2000, type: WidthType.DXA },
            borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } },
            shading: { fill: "4472C4", type: ShadingType.CLEAR },
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, style: "TableHeader", children: [new TextRun("成本")] })]
          })
        ]
      }),
      new TableRow({
        children: [
          new TableCell({ width: { size: 2000, type: WidthType.DXA }, borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } }, children: [new Paragraph({ style: "Body", children: [new TextRun("Vercel")] })] }),
          new TableCell({ width: { size: 2000, type: WidthType.DXA }, borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } }, children: [new Paragraph({ alignment: AlignmentType.CENTER, style: "Body", children: [new TextRun("✅ 100GB带宽")] })] }),
          new TableCell({ width: { size: 2000, type: WidthType.DXA }, borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } }, children: [new Paragraph({ alignment: AlignmentType.CENTER, style: "Body", children: [new TextRun("$0")] })] })
        ]
      }),
      new TableRow({
        children: [
          new TableCell({ width: { size: 2000, type: WidthType.DXA }, borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } }, children: [new Paragraph({ style: "Body", children: [new TextRun("Render")] })] }),
          new TableCell({ width: { size: 2000, type: WidthType.DXA }, borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } }, children: [new Paragraph({ alignment: AlignmentType.CENTER, style: "Body", children: [new TextRun("✅ 免费实例")] })] }),
          new TableCell({ width: { size: 2000, type: WidthType.DXA }, borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } }, children: [new Paragraph({ alignment: AlignmentType.CENTER, style: "Body", children: [new TextRun("$0")] })] })
        ]
      }),
      new TableRow({
        children: [
          new TableCell({ width: { size: 2000, type: WidthType.DXA }, borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } }, children: [new Paragraph({ style: "Body", children: [new TextRun("Supabase")] })] }),
          new TableCell({ width: { size: 2000, type: WidthType.DXA }, borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } }, children: [new Paragraph({ alignment: AlignmentType.CENTER, style: "Body", children: [new TextRun("✅ 500MB DB")] })] }),
          new TableCell({ width: { size: 2000, type: WidthType.DXA }, borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } }, children: [new Paragraph({ alignment: AlignmentType.CENTER, style: "Body", children: [new TextRun("$0")] })] })
        ]
      }),
      new TableCell({ width: { size: 2000, type: WidthType.DXA }, borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } }, children: [new Paragraph([new TextRun("域名")] })] }),
      new TableCell({ width: { size: 200, type: WidthType.DXA }, borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } }, children: [new Paragraph({ alignment: AlignmentType.CENTER, style: "Body", children: [new TextRun("-")] })] }),
      new TableCell({ width: { size: 2000, type: WidthType.DXA }, borders: { all: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } }, shading: { fill: "F2F2F2", type: ShadingType.CLEAR }, children: [new Paragraph({ alignment: AlignmentType.CENTER, style: "Body", children: [new TextRun("~$1/月")] })] })
    ]
  }),
  
  new Paragraph({ children: [new PageBreak()] })
);

// 创建文档
const doc = new Document({
  styles: {
    default: { document: { run: { font: "Arial", size: 24 } } },
    paragraphStyles: [
      { id: "Title", name: "Title", basedOn: "Normal", run: { size: 56, bold: true, color: "000000", font: "Arial" }, paragraph: { spacing: { before: 240, after: 120 }, alignment: AlignmentType.CENTER } },
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 32, bold: true, color: "000000", font: "Arial" }, paragraph: { spacing: { before: 240, after: 240 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 28, bold: true, color: "000000", font: "Arial" }, paragraph: { spacing: { before: 180, after: 180 }, outlineLevel: 1 } },
      { id: "Body", name: "Body", basedOn: "Normal", run: { size: 24, color: "333333", font: "Arial" }, paragraph: { spacing: { after: 120 }, lineSpacing: 1.5 } },
      { id: "TableHeader", name: "TableHeader", basedOn: "Normal", run: { size: 22, bold: true, color: "FFFFFF", font: "Arial" }, paragraph: { alignment: AlignmentType.CENTER } }
    ]
  },
  sections: [{
    properties: {
      page: {
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
        size: { orientation: PageOrientation.PORTRAIT }
      }
    },
    children: children
  }]
});

// 生成文档
Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync("画档Artfile技术方案.docx", buffer);
  console.log("✅ 文档已生成: 画档Artfile技术方案.docx");
}).catch(err => {
  console.error("❌ 生成失败:", err);
  process.exit(1);
});
