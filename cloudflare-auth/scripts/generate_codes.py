#!/usr/bin/env python3
"""
批量生成小红书店铺一次性兑换码 + Cloudflare D1 导入 SQL + 小红书自动发货卡密文本。
用法：
  python3 cloudflare-auth/scripts/generate_codes.py --count 100 --days 365 --note "xhs-batch1"
"""
import argparse
import os
import secrets
import time

ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"  # 去除易混淆字符 0/O/1/I


def gen_code(prefix="JM"):
    p1 = "".join(secrets.choice(ALPHABET) for _ in range(4))
    p2 = "".join(secrets.choice(ALPHABET) for _ in range(4))
    return f"{prefix}-{p1}-{p2}"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--count", type=int, default=50, help="生成兑换码数量")
    parser.add_argument("--days", type=int, default=365, help="单码权益有效天数（默认 365 天）")
    parser.add_argument("--domain", type=str, default="https://talktalk.justmetquiz.com", help="正式子域名")
    parser.add_argument("--note", type=str, default="xhs-launch", help="批次备注")
    args = parser.parse_args()

    out_dir = os.path.dirname(os.path.abspath(__file__))
    now_ms = int(time.time() * 1000)
    codes = []
    seen = set()
    while len(codes) < args.count:
        c = gen_code()
        if c not in seen:
            seen.add(c)
            codes.append(c)

    sql_path = os.path.join(out_dir, f"codes_{args.note}.sql")
    xhs_path = os.path.join(out_dir, f"xhs_delivery_{args.note}.txt")

    with open(sql_path, "w", encoding="utf-8") as f:
        for c in codes:
            f.write(
                f"INSERT OR IGNORE INTO redemption_codes (code, plan_days, status, created_at, note) "
                f"VALUES ('{c}', {args.days}, 'unused', {now_ms}, '{args.note}');\n"
            )

    with open(xhs_path, "w", encoding="utf-8") as f:
        for c in codes:
            f.write(
                f"Justmet · TalkTalk 英语自习室专属激活链接：{args.domain}/?code={c} "
                f"（如链接打不开，浏览器打开 {args.domain} 输入兑换码：{c}，有效期 {args.days} 天，支持 1 台手机 + 2 台电脑/iPad（共 3 台）同时在线）\n"
            )

    print(f"Generated {len(codes)} codes:")
    print(f"  D1 SQL import : {sql_path}")
    print(f"  XHS delivery  : {xhs_path}")


if __name__ == "__main__":
    main()
