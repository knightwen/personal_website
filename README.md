# Personal Website

基于官方 Next.js App Router、React、TypeScript 和 Tailwind CSS 的中英文个人作品站。页面内容位于 `app/`，图片和图标位于 `public/`。通过 `?lang=en` 可直接打开英文页面。

## 本地开发

使用 Node.js 22.13 或更高版本，运行 `npm ci` 安装依赖，再用 `npm run dev` 启动开发服务器。

## 构建与验证

`npm run build` 生成生产构建，`npm start` 启动生产服务器。`npm test` 构建网站并通过 HTTP 验证中英文首页、案例路由和静态资源。`npm run lint` 检查代码。

## Vercel

导入此仓库，选择 Next.js 预设，根目录使用仓库根目录，构建和输出目录使用预设默认值。网站内容和字体随项目提供。

[项目背景](docs/project-context.md)
