# YRkeepfit (React + Vite + PWA)

一个在 iPhone 上可“添加到主屏幕”的打卡应用：14 个动作，每天勾选；自动统计最近 14 天与累计次数。

## 功能
- 14 项：引体、卧推、俯卧撑、深蹲、跑步、提缩耸、拉背、二头、三头、卷腹、仰卧起、侧卧桥、立侧腹、握力
- 今日打卡（红=未做，绿=已做）
- 最近 14 天统计（以所选日期为结束日）
- 累计次数
- 本地备份导入/导出（JSON）
- PWA（离线可用）

## 本地运行
```bash
npm i
npm run dev
```

## 构建
```bash
npm run build
npm run preview
```

## 部署到 GitHub → Vercel
1. 在 GitHub 创建一个空仓库（例如 `YRkeepfit`）。
2. 在本项目根目录执行：
```bash
git init
git add .
git commit -m "init: YRkeepfit"
git branch -M main
git remote add origin https://github.com/<你的用户名>/YRkeepfit.git
git push -u origin main
```
3. 打开 Vercel → Add New → Project → 选择上面的仓库 → Deploy（Framework 选择 **Vite**，Output 默认 `dist/`）。

## PWA 安装（iPhone）
- 用 Safari 打开你的部署地址 → 分享 → 添加到主屏幕。首次联网打开一次后可离线访问。

## 备注
- 每个动作每天最多记 1 次。
- 如果你修改了静态文件，请同时更新 `/public/sw.js` 中的缓存版本 `yrkeepfit-vX`。
