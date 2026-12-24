---
description: Abandon 双语备考工作台项目规范：语义化版本号、安全发版、云同步删除一致性与移动端交互约束
---

# Abandon 项目工程与交互规则

## 1. 版本号与更新日志规范
- **三位语义化递增**：日常小改动、Bug 修复、交互/样式微调必须递增**第三位小版本号**（从 `0.5.1` 起按 `0.5.1` → `0.5.2` → … → `0.5.10` 递增，预留充足小版本位）；仅在新增核心模块或大改版时递增第二位版本号（如 `0.6.0`）。
- **发版三件套**：每次对外更新同步修改 `package.json` 的 `version`、在 `CHANGELOG.md` 顶部记录中文更新说明，并在 GitHub 打对应的 `vX.Y.Z` Tag（`vite.config.js` 自动显示 `v0.5.1` 格式，仅去除末尾 `.0`）。

## 2. 仓库隐私与多会话安全推送
- **双仓隔离**：公开代码仓库 `k1sfire/bilingual-study-workbench-2027` 严禁写入个人数据、学习日志或 Token；个人同步数据仅存私有仓库 `k1sfire/bilingual-study-data`；新建 GitHub 仓库默认 `--private`。
- **防覆盖推送**：向 `main` 推送前必须先查询远端最新 `HEAD` SHA 与最新 Tag，严禁 `force` 覆盖；若远端已有其他并行会话的新提交，先同步合并变动再顺延版本号发布。
- **Android 覆盖安装兼容**：保留 `capacitor.config.json` 中 `"appId": "com.k1sfire.bilingualstudy2027"` 与 `"appName": "Abandon"` 不变，确保用户覆盖安装 APK 时本地数据不丢失。

## 3. 云端同步删除一致性（防数据复活）
- 凡参与跨端合并的列表数据（`mistakes`、`flashcards`、`roadmap`），删除操作必须同时写入 `deletedIds.<bucket>[id] = Date.now()` 墓碑时间戳，并在 `src/utils/mergeData.js`（含 `smartMergeState` 与紧凑同步码编解码）中按时间戳过滤，禁止仅从本地数组移除。
- 移动端云端自动同步保持串行上传队列，并在切后台（`visibilitychange: hidden`）时立即冲洗未上传的本地改动。

## 4. 移动端（6.3 英寸）UI 与手势红线
- 严禁使用原生 `alert()` / `confirm()` / `prompt()`，统一使用应用内 `Modal` / `Toast`。
- 手机端（`< 768px`）仅在「设置」页显示顶栏及中性色「扫码」按钮（桌面端不显示扫码）；「词卡」「错题」「设置」不显示打卡日历。
- 手机端滑屏切页必须通过非被动 `touchmove`（`{ passive: false }`）在横向锁定后调用 `preventDefault()` 防止纵向漂移，拖拽直接驱动 `translate3d` 避免 React 重绘卡顿，切页归顶必须显式使用 `window.scrollTo({ top: 0, left: 0, behavior: 'instant' })`（防止受全局 `scroll-behavior: smooth` 影响产生向下位移）。
- 双语主题色固定：日语主攻朱红 `#E11D48`，法语保底钴蓝 `#2563EB`。
