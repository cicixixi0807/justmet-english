# Justmet · TalkTalk 上线部署指南（Cloudflare Pages + Workers + D1）

本指南将英语自习室部署到你的子域名 **`https://talktalk.justmetquiz.com`**（与海外恋综站隔离；自习室内的「恋综模拟器」入口保持指向国内站 `https://justmet.pages.dev`）。

---

## 核心已配置规则
- **有效期免登录**：首次激活/登录后 **30 天（1 个月）免重复登录**（在权益有效期内）。
- **防共享护栏**：单账号 **最多 3 台设备同时在线（1 台手机 + 2 台电脑/iPad）**；第 2 台手机或第 3 台电脑/iPad 登录时自动踢出同类最早的在线设备，旧设备下次请求自动退回登录窗。
- **小红书发卡密**：一次性兑换码（激活即作废），支持专属链接 `https://talktalk.justmetquiz.com/?code=JM-XXXX-XXXX` 自动弹窗填码，也支持手动输码。

---

## 第一步：部署前端到 Cloudflare Pages（绑定 `talktalk.justmetquiz.com`）
1. 登录 Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → 上传或关联本仓库目录（注意：音视频大文件走 R2，不要提交进 GitHub）。
2. 在该 Pages 项目的 **Custom domains** 里添加子域名：`talktalk.justmetquiz.com`（Cloudflare 会自动在 `justmetquiz.com` 下加 CNAME 和 HTTPS 证书）。

---

## 第二步：创建 D1 数据库并部署鉴权 Worker（约 3 分钟）
在终端进入 `cloudflare-auth/` 目录执行：

```bash
cd cloudflare-auth

# 1. 登录你的 Cloudflare 账号（会弹浏览器授权）
npx wrangler login

# 2. 创建 D1 数据库（记住输出的 database_id）
npx wrangler d1 create talktalk-auth-db
```

把上一步输出的 `database_id` 填进 `cloudflare-auth/wrangler.toml` 的 `database_id = "..."`，然后继续：

```bash
# 3. 初始化数据表（兑换码 / 用户 / 会话）
npx wrangler d1 execute talktalk-auth-db --remote --file=./schema.sql

# 4. 部署 Worker
npx wrangler deploy
```

5. 打开 Cloudflare Dashboard → `justmetquiz.com` → **Workers Routes** → 添加路由：
   - **Route**: `talktalk.justmetquiz.com/api/*`
   - **Worker**: `talktalk-auth`

---

## 第三步：批量生成小红书店铺兑换码并导入
```bash
# 生成 100 个 365 天有效的一次性兑换码
python3 cloudflare-auth/scripts/generate_codes.py --count 100 --days 365 --note xhs-batch1

# 导入 Cloudflare D1 正式库
npx wrangler d1 execute talktalk-auth-db --remote --file=./scripts/codes_xhs-batch1.sql
```

生成的 `cloudflare-auth/scripts/xhs_delivery_xhs-batch1.txt` 每行就是一条完整的小红书自动发货卡密（含专属激活链接 + 纯兑换码备用），直接导入小红书店铺虚拟卡密自动发货即可！
