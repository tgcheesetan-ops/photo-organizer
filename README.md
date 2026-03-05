# 光影库 📷 - 部署指南

## 方法一：Vercel 部署（推荐，免费）

### 步骤 1：上传到 GitHub
1. 去 [github.com](https://github.com) 注册/登录
2. 点右上角「+」→「New repository」
3. 仓库名填 `photo-organizer`，点「Create repository」
4. 把这个文件夹里的所有文件上传上去

### 步骤 2：连接 Vercel
1. 去 [vercel.com](https://vercel.com) 用 GitHub 账号登录
2. 点「Add New Project」→ 选择你的 `photo-organizer` 仓库
3. 框架选「Create React App」，其他默认
4. 点「Deploy」

### 步骤 3：等待部署完成
约 1-2 分钟后，Vercel 会给你一个网址，例如：
`https://photo-organizer-xxx.vercel.app`

✅ 用手机浏览器打开这个网址就可以使用了！

---

## 方法二：完全在线（无需安装任何东西）

1. 去 [stackblitz.com](https://stackblitz.com)
2. 点「Start a new project」→ 选「React」
3. 把 `src/App.js` 的内容粘贴进去
4. 点右上角「Share」→「Deploy」

---

## 本地运行（电脑测试用）

```bash
npm install
npm start
```

浏览器会自动打开 http://localhost:3000
