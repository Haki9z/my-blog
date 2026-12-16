# Zsx 的技术博客

个人技术博客，记录技术学习笔记、项目实践与问题排查复盘。

- 线上地址：https://my-blog-6fm.pages.dev/
- 技术栈：[Astro](https://astro.build/) + [Tailwind CSS](https://tailwindcss.com/) + [Pagefind](https://pagefind.app/)（基于 [AstroPaper](https://github.com/satnaing/astro-paper) 主题定制）
- 部署方式：GitHub + Cloudflare Pages 静态托管

## 本地开发

需要 Node.js `>=22.12.0` 与 `pnpm`。

```bash
pnpm install
pnpm run dev
```

## 常用命令

| 命令                    | 说明                                           |
| ----------------------- | ---------------------------------------------- |
| `pnpm run dev`          | 启动本地开发服务器                             |
| `pnpm run build`        | 类型检查、构建静态站点并生成 Pagefind 搜索索引 |
| `pnpm run preview`      | 本地预览构建产物                               |
| `pnpm run lint`         | 运行 ESLint 检查                               |
| `pnpm run format:check` | 检查 Prettier 代码格式                         |
| `pnpm run format`       | 自动格式化代码                                 |

## 目录说明

- `astro-paper.config.ts`：站点信息、导航、社交链接等功能配置
- `src/content/posts/`：博客文章（Markdown / MDX）及文章配图
- `src/content/pages/about.md`：关于我页面内容
- `public/_headers`：Cloudflare Pages 安全响应头与静态资源缓存策略
