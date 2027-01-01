# Justmet · TalkTalk 上架交接文档（给 Lexi）— 兑换码 & 登录体系

> **线上环境已全部部署就绪，无需重新建库或改 DNS。**

---

## 一、线上基础设施清单（已就绪）

| 项目 | 正式配置 |
|---|---|
| 网站域名 | `https://talktalk.justmetquiz.com` |
| Cloudflare Account ID | `ac90d2d0f9ec1ef3acc8c435ce75d5ae` |
| Cloudflare Zone ID (`justmetquiz.com`) | `8d54ee5a3f27dbe765d408969f426c8b` |
| 前端托管（Cloudflare Pages） | `justmet-talktalk` |
| 鉴权 & 词典 Worker | `talktalk-auth`（路由：`talktalk.justmetquiz.com/api/*`） |
| 数据库（Cloudflare D1） | `talktalk-auth-db`（Database ID: `76966bd6-4bbe-47db-958d-757440f61f3e`） |
| 媒体 CDN（Cloudflare R2） | `talktalk-media` → `https://media.justmetquiz.com/content/...` |
| 恋综模拟器跳转链接 | `https://justmet.pages.dev`（固定不变） |

---

## 二、已上线的核心登录与防共享规则（`cloudflare-auth/src/index.js`）

1. **一次性兑换码激活注册（`POST /api/auth/redeem`）**
   - 顾客凭小红书订单卡密（`JM-XXXX-XXXX`）+ 手机号或邮箱 + 昵称 + 至少 6 位密码激活。
   - **原子化防重**：激活瞬间 `redemption_codes.status` 从 `unused` 变为 `redeemed`，同一兑换码绝对无法被第 2 个人重复激活。
   - 激活后按该码的 `plan_days`（默认 `365` 天，可按月卡/季卡/年卡分批设天数）自动计算账号到期时间 `users.expires_at`。
   - 支持**带码专属链接**自动填码：`https://talktalk.justmetquiz.com/?code=JM-XXXX-XXXX`（顾客点开自动带入兑换码，也支持手动粘贴输入）。

2. **老用户登录（`POST /api/auth/login`）**
   - 输入注册时的手机号/邮箱 + 密码即可登录；密码采用 PBKDF2-SHA256（100,000 次迭代 + 随机盐）加密存储。
   - 若账号权益已过期（`now > users.expires_at`），接口返回 `403 PLAN_EXPIRED` 并提示「账号权益已到期，请联系客服续费」。

3. **30 天免重复登录（`GET /api/auth/me`）**
   - 每次登录签发 `30 天`（`SESSION_DAYS=30`）有效会话（同时写入 `HttpOnly + Secure` Cookie `tt_session` 与前端 `Bearer Token`），在权益有效期内 1 个月免重复输密码。

4. **严格设备限制（已升级上线，防 2 台手机拼单共享）**
   - Worker 根据 `User-Agent` / `deviceLabel` 自动将设备分为两类：`phone`（手机）与 `desktop_tablet`（电脑 / iPad）。
   - **每账号严格最多同时在线：1 台手机 + 2 台电脑/iPad（上限 3 台）**。
   - 若有人在**第 2 台手机**上登录同一账号，**第 1 台手机的会话会立即从 `sessions` 表删除并被踢下线**，旧手机下次打开会收到提示「当前账号已在另一台同类设备登录（仅支持 1 台手机 + 2 台电脑/iPad 同时在线），当前设备已下线，请重新登录」。
   - 同理，第 3 台电脑/iPad 登录会立即踢掉最早的那台电脑/iPad；但顾客本人「自己手机 + 自己的两台电脑/iPad」同时学习完全不受影响。

5. **退出登录（`POST /api/auth/logout`）**
   - 清除当前设备会话记录与 `tt_session` Cookie。

---

## 三、小红书上架发码流程（Lexi 直接操作）

### 1. 批量生成小红书自动发货卡密
在仓库根目录运行（按需修改 `--count` 数量、`--days` 有效天数、`--note` 批次备注）：

```bash
# 例：生成 200 个 365 天有效的一次性兑换码（批次名 xhs-launch-01）
python3 cloudflare-auth/scripts/generate_codes.py --count 200 --days 365 --note xhs-launch-01
```

脚本会生成 2 个文件在 `cloudflare-auth/scripts/` 下：
- `codes_xhs-launch-01.sql`：导入 D1 正式库的 SQL 文件
- `xhs_delivery_xhs-launch-01.txt`：每行一条小红书自动发货卡密文本（含专属激活链接 + 纯兑换码），**直接导入小红书店铺虚拟卡密自动发货**即可。

> **重要**：生成的 `.sql` 和 `.txt` 卡密文件**绝对不要提交到 GitHub**！

### 2. 导入 Cloudflare D1 正式库
```bash
cd cloudflare-auth
npx wrangler d1 execute talktalk-auth-db --remote --file=./scripts/codes_xhs-launch-01.sql
```
（也可直接在 Cloudflare Dashboard → D1 → `talktalk-auth-db` → Console 粘贴执行 SQL。）

---

## 四、客服高频排查与运维 SQL（直接在 D1 Console 执行）

```sql
-- 1. 查看某批次剩余未用/已用兑换码数量
SELECT note, status, COUNT(*) AS cnt FROM redemption_codes GROUP BY note, status;

-- 2. 查单个兑换码状态与激活人
SELECT c.code, c.status, c.plan_days, datetime(c.redeemed_at/1000,'unixepoch','+8 hours') AS redeemed_time,
       u.account, u.nickname, datetime(u.expires_at/1000,'unixepoch','+8 hours') AS plan_expires
FROM redemption_codes c
LEFT JOIN users u ON c.redeemed_by_user_id = u.id
WHERE c.code = 'JM-XXXX-XXXX';

-- 3. 作废某个未使用的兑换码（如顾客退款）
UPDATE redemption_codes SET status = 'revoked' WHERE code = 'JM-XXXX-XXXX' AND status = 'unused';

-- 4. 顾客续费：给指定账号延长 365 天权益
UPDATE users
SET expires_at = MAX(expires_at, strftime('%s','now')*1000) + 365 * 86400 * 1000
WHERE account = 'customer@example.com';

-- 5. 查看某账号当前在线设备列表（排查顶号问题）
SELECT s.device_label,
       datetime(s.last_seen_at/1000,'unixepoch','+8 hours') AS last_seen
FROM sessions s JOIN users u ON s.user_id = u.id
WHERE u.account = 'customer@example.com';

-- 6. 强制踢出某账号全部在线设备（如账号疑似泄露）
DELETE FROM sessions WHERE user_id = (SELECT id FROM users WHERE account = 'customer@example.com');
```

---

## 五、上架前待确认项（给 cici & Lexi）
1. **首批上架卡密规格**：确认首批各 SKU 对应的 `--days` 天数（如 90 天 / 365 天）与首批生成张数，跑完 `generate_codes.py` 导入 D1 后即可挂小红书自动发货。
2. **忘记密码处理**：目前为轻量无短信版，顾客若忘记密码可私信小红书客服提供订单号/兑换码，由后台重置。
3. **测试演示码清理**：上架前建议在 D1 检查 `SELECT * FROM redemption_codes WHERE status = 'unused' LIMIT 20;` 确认无多余内部测试码残留。
