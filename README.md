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

| 命令                      | 说明                                           |
| ------------------------- | ---------------------------------------------- |
| `pnpm run dev`            | 启动本地开发服务器                             |
| `pnpm run build`          | 类型检查、构建静态站点并生成 Pagefind 搜索索引 |
| `pnpm run preview`        | 本地预览构建产物                               |
| `pnpm run images:dry-run` | 预览待同步到 Cloudflare R2 的本地文章配图      |
| `pnpm run images:sync`    | 压缩并上传本地文章配图到 R2，自动替换文章链接  |
| `pnpm run lint`           | 运行 ESLint 检查                               |
| `pnpm run format:check`   | 检查 Prettier 代码格式                         |
| `pnpm run format`         | 自动格式化代码                                 |

## Cloudflare R2 图床配置与写作流程

文章配图支持托管到 **Cloudflare R2**，写文章时照常把图片放进 `src/content/posts/image/` 并用相对路径引用，发布前执行一条命令即可自动压缩为 WebP、上传到 R2、替换文章链接并清理本地图片。

### 首次配置（一次性）

1. **创建 Bucket**：登录 Cloudflare 控制台 → **R2 Object Storage** → **Create bucket**（例如命名为 `my-blog-images`）。
2. **绑定自定义域名**：进入该 Bucket → **Settings** → **Public Access / Custom Domains** → **Add**，填入托管在 Cloudflare 的子域名（例如 `img.yourdomain.com`），Cloudflare 会自动添加 DNS 记录并启用 CDN 缓存与 HTTPS。
3. **创建 API Token**：在 R2 概览页点击 **Manage R2 API Tokens** → **Create API Token**，权限选择 **Object Read & Write**，范围仅限刚才创建的 Bucket（最小权限），记下 `Access Key ID` 和 `Secret Access Key`（以及控制台中的 `Account ID`）。
4. **配置本地环境变量**：复制 `.env.example` 为 `.env` 并填入以上信息（`.env` 已被 `.gitignore` 忽略，不会被提交，CI / Cloudflare Pages 构建也不需要 R2 密钥）。

### 日常同步与常用参数

```bash
# 1. 预览将要上传的图片、WebP 压缩体积和目标 URL（不上传、不改文件）
pnpm run images:dry-run

# 2. 正式上传到 R2，自动替换文章中的相对路径并清理已上传的本地图片
pnpm run images:sync

# 可选参数：
# 保留本地图片不删除：pnpm run images:sync -- --keep-local
# 不转 WebP、按原格式上传：pnpm run images:sync -- --no-webp
```

> 说明：上传后的图片按内容哈希命名（如 `blog/<hash>.webp`），并附带 `Cache-Control: public, max-age=31536000, immutable` 长期缓存头；重复执行会自动跳过 R2 中已存在的图片。

## 目录说明

- `astro-paper.config.ts`：站点信息、导航、社交链接等功能配置
- `src/content/posts/`：博客文章（Markdown / MDX）及文章配图
- `src/content/pages/about.md`：关于我页面内容
- `public/_headers`：Cloudflare Pages 安全响应头与静态资源缓存策略
