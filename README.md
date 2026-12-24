# Abandon（日语 N2 主攻 + 法语 B1 保底双语备考工作台）

集「每日 105 分钟规划 + 时段资源直达 + 内置双语 SRS 词卡 + 交互式打卡日历 + 手机弹窗提醒 + 电脑/手机双端同步 + Gemini 助教联动」于一体的个人语言学习 PWA Web 应用。

## 核心特性

- **目标仪表盘与交互式打卡日历**：本周 7 天打卡条 + 整月打卡日历（支持补卡/微调双语时长）、连续打卡天数（Streak）、年度总时长进度条（日语 500h / 法语 180h）与防倦怠提示（超 120 分钟温和提醒）。
- **今日 105 分钟打卡 & 资源直达**：工作日模式（105m）与周日复盘模式（90m），支持联动专注倒计时器结算、自定义增删资源链接、YouTube/B站视频应用内抽屉嵌入观看（边看边记错题/词卡）以及「问 Gemini」快捷指令。
- **内置双语 SRS 词卡引擎（SM-2 算法）**：预置 40 张核心词卡（日语 N5–N4 20 张 + 法语 A1–A2 20 张），支持 3D 翻面、假名开关、Web Speech API 双语朗读（0.8x / 1.0x）、顽固词保护机制（Leech Rescue）、手动新增及 Tab/逗号批量导入。
- **2027 四阶段路线图与数据统计**：Q1–Q4 季度里程碑与可增删周任务清单、近一年 5 档颜色打卡热力图、近 7 天日/法时长对比与 7:3 投入纠偏提示。
- **双语错题本**：分类/状态筛选，与 SRS 词卡一键转化及 Gemini 举一反三出题双向打通。
- **手机弹窗提醒（三重保障）**：自定义每日 3 段提醒时间、RFC 5545 标准 `.ics` 重复日历闹钟导出、浏览器/PWA 通知 + 30s 轮询、可选 Bark / ntfy.sh Webhook 推送。
- **双端进程同步**：增量压缩二维码 & `#sync=` 直达同步链接（`lz-string` + `qrcode.react`）、零代码 Supabase REST API 自动云同步、本地 JSON 导入导出兜底，按 `updatedAt` 智能合并。
- **PWA 支持 & 响应式布局**：支持手机端「添加到主屏幕」全屏使用；桌面端顶部导航 + 双栏布局，手机端（`< 768px`）底部 5 标签导航栏，支持浅色/深色模式自动记忆。

## 目录结构

```text
bilingual-study-workbench-2027/
├── public/                     # 静态资源与 PWA 配置
│   ├── icons/                  # 应用图标 (SVG / 192px / 512px PNG)
│   ├── manifest.json           # PWA Manifest
│   └── sw.js                   # Service Worker（离线缓存与通知点击）
├── src/
│   ├── components/
│   │   ├── common/             # 通用组件（Modal、ToastContainer、SyncStatusBadge）
│   │   ├── flashcards/         # 双语 SRS 词卡（卡片翻转、新增、批量导入、管理）
│   │   ├── layout/             # 顶部导航、底部移动导航、仪表盘与打卡日历
│   │   ├── mistakes/           # 双语错题本与录入弹窗
│   │   ├── roadmap/            # 四阶段路线图、热力图与 7:3 统计图
│   │   ├── sync/               # 提醒设置、二维码快传、Supabase 云同步、JSON 备份
│   │   └── today/              # 今日任务卡片、专注计时器、内嵌视频学习抽屉
│   ├── data/                   # 初始预置数据（日程、40张词卡、路线图、示例错题）
│   ├── hooks/                  # 核心状态与业务逻辑 Hooks
│   │   ├── useStudyStore.js    # localStorage 持久化、打卡、补卡与全局状态
│   │   ├── useSRS.js           # SM-2 间隔重复算法与批量解析
│   │   ├── useReminder.js      # 通知权限、定时检查与 Webhook 推送
│   │   └── useCloudSync.js     # Supabase REST API 自动云同步
│   ├── utils/                  # 工具模块（audio、icsGenerator、mergeData、storage、youtube）
│   ├── App.jsx                 # 根组件与路由/Hash 同步入口
│   ├── index.css               # Tailwind 样式与 3D 翻卡动画
│   └── main.jsx                # 入口文件与 Service Worker 注册
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
└── vite.config.js
```

## 本地开发与构建

```bash
# 安装依赖
npm install

# 启动开发服务器（局域网手机可访问）
npm run dev

# 构建生产包
npm run build

# 预览生产包
npm run preview
```

## 技术栈

- React 18 + Vite 6
- Tailwind CSS 3
- Lucide React
- `qrcode.react` & `lz-string`
