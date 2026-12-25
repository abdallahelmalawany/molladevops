---
tags:
  - Terraform
  - Terraform Associate
  - Changelog
---

# What Changed vs. the Course

الـ PDF الأصلي كان على Terraform 1.5 تقريباً وامتحان **003**. دي كل حاجة اتشالت أو اتصلحت أو اتزوّدت، علشان لو رجعت للـ PDF ماتتلخبطش.

## 1. قديم واتبدّل

| في الكورس | الحالة دلوقتي | البديل |
|---|---|---|
| Terraform Cloud | اتغير اسمها (2024) | [HCP Terraform](13-hcp-terraform.md) |
| `terraform taint` | deprecated من 0.15.2 | `apply -replace=ADDR` |
| `terraform refresh` | deprecated | `apply -refresh-only` |
| `null_resource` | فيه بديل مدمج (1.4) | `terraform_data` |
| S3 `dynamodb_table` | deprecated (1.11) | `use_lockfile = true` |
| `backend "remote"` | legacy | `cloud {}` |
| `aws_eip { vpc = true }` | deprecated في AWS v5 | `domain = "vpc"` |
| AWS provider `~> 4.0` | major قديم | `~> 6.0` |
| `amazon-linux-extras` | Amazon Linux 2 بس (EOL 30 يونيو 2026) | `dnf` على AL2023 |
| ETCD كـ backend | اتشال من 1.3 | القايمة الحالية |
| `required_version = "<0.11"` | قبل 1.0 | `>= 1.12.0` |
| `web.*.public_ip` | legacy splat | `web[*].public_ip` |
| امتحان 003 | اتقفل | [004](17-exam.md) |
| webgraphviz.com | موقع خارجي | `dot -Tsvg` عندك |

## 2. معلومات اتصلحت

| الكورس قال | الصح |
|---|---|
| Terraform "open source" | BSL 1.1 من 1.6. الـ open source هو OpenTofu |
| Provider tier اسمه Verified | بقى **Partner** |
| Verified modules بتصينها HashiCorp | بتصينها **الشركة الشريكة**، و HashiCorp بتراجعها |
| الـ workspaces في فولدرات منفصلة | نفس الكود، والـ **state** بس منفصل |
| الملفات بتتقري "أبجدي" | كلها بتتدمج، والترتيب مش فارق |
| `substr(var.server_ami, 0, 3) == "ami-"` | `substr(..., 0, 4)` أو `startswith` |
| 6 أسماء محجوزة | وكمان `version` و `locals` |
| Precedence ناقصة | كاملة، من `default` لحد `-var` |
| `Prevent_destroy` | حروف صغيرة: `prevent_destroy` |
| `#!bin/bash` في الـ capstone | `#!/bin/bash` |
| السيرفرين بيطبعوا "server 1" | بيطبعوا الـ hostname والـ AZ الحقيقيين |

## 3. زيادات مش في الكورس

- **اللغة**: `for`، `optional()`، `object` / `tuple`، `nullable`، كل الـ lifecycle، custom conditions، provider functions (1.8)، cross-variable validation (1.9).
- **الـ workflow**: `console`، `test`، `providers lock`، `-detailed-exitcode`، `TF_LOG_CORE` / `PROVIDER`.
- **الـ state**: partial backend config، جدول الـ drift، `moved` (1.1)، `removed` (1.7)، `import` بـ `for_each` (1.7).
- **الأسرار**: ephemeral (1.10)، write-only (1.11)، Vault، OIDC.
- **HCP Terraform**: projects، execution modes، variable sets، run tasks، OPA، health assessments، Stacks.
- **التطبيق**: حلول لكل الـ labs، Lab 0 من غير cloud، CI/CD، quizzes.

## 4. بعد 1.12: إيه اللي نزل؟

الامتحان على 1.12، والأحدث وقت الكتابة (ديسمبر 2026) هو **1.17**. دي أهم حاجة في كل إصدار:

| Version | الجديد |
|---|---|
| **1.13** (أغسطس 2025) | أمر `terraform stacks` |
| **1.14** (نوفمبر 2025) | `terraform query` بيدوّر على resources موجودة، و `action` blocks |
| **1.15** (أبريل 2026) | variables و locals في `source` و `version` بتوع الـ module، و `deprecated` للـ variables والـ outputs |
| **1.16** (أغسطس 2026) | `import` جوه الـ modules، و `destroy = false` في الـ `lifecycle` |
| **1.17** (أكتوبر 2026) | variables في الـ provider requirements، و `-minimal-refresh` |

من الـ [release notes](https://github.com/hashicorp/terraform/releases). الحاجات دي **مش في امتحان 004**.

Previous: [17 · Exam](17-exam.md)
