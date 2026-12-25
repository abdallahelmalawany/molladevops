---
tags:
  - Terraform
  - Terraform Associate
  - IaC
---

# Terraform

تكتب الـ infrastructure بتاعتك في ملفات، تشوف هيحصل إيه قبل ما يحصل، وتنفذ. الكورس ده بياخدك من "يعني إيه IaC" لحد امتحان **Terraform Associate (004)**.

الشرح **مصري + English**، وكل درس فيه:

- ملخص 30 ثانية في الأول و quick recap في الآخر.
- **Diagrams** بتمشي خطوة خطوة، و **terminal** بيكتب الأوامر قدامك.
- **Quizzes** بشكل أسئلة الامتحان، وتمارين بحلول مخفية.

!!! tip "مش محتاج حساب AWS علشان تبدأ"
    أغلب الأفكار (`for_each`, `moved`, `state`, workspaces, validation) بتتجرب بـ `terraform_data` المدمج في Terraform. ابدأ من [أول project](01-introduction.md#first-project) أو [Lab 0](15-labs.md).

## الدروس

| # | الدرس | فيه إيه | Exam |
|---|---|---|---|
| 01 | [Introduction & IaC](01-introduction.md) | declarative، والـ Core والـ plugins، وأول project | 1a–1c |
| 02 | [Providers](02-providers.md) | versions، lock file، `alias` | 2a–2c |
| 03 | [Resources & data sources](03-resources-data.md) | references، dependencies، `lifecycle` | 4a, 4b, 4f |
| 04 | [Workflow & CLI](04-workflow-cli.md) | تقرا الـ plan صح، والـ debugging | 3a–3g, 7c |
| 05 | [Variables, locals & outputs](05-variables-outputs.md) | types، ومين يغلب مين | 4c, 4d |
| 06 | [Expressions & functions](06-expressions-functions.md) | `count` ضد `for_each` بالصورة | 4d, 4e |
| 07 | [Validation](07-validation-conditions.md) | pre / postcondition و `check` | 4g |
| 08 | [Provisioners](08-provisioners.md) | وليه آخر حل، و `terraform_data` | |
| 09 | [State & backends](09-state-backends.md) | locking، drift، workspaces | 2d, 6a–6d, 7b |
| 10 | [Import & refactoring](10-import-refactor.md) | `import`, `moved`, `removed` | 6d, 7a |
| 11 | [Modules](11-modules.md) | scope، sources، Registry | 5a–5d |
| 12 | [Secrets](12-secrets-security.md) | ephemeral و write-only و Vault | 4h |
| 13 | [HCP Terraform](13-hcp-terraform.md) | workspaces، runs، policies | 8a–8d |
| 14 | [Best practices](14-best-practices.md) | pipeline، Git، checklist | |
| 15 | [Labs](15-labs.md) | 8 labs و 2 capstones | |
| 16 | [Cheat sheet](16-cheatsheet.md) | "عايز أعمل كذا" + 10 أخطاء | |
| 17 | [Exam guide](17-exam.md) | امتحان صغير + خطة أسبوعين | |
| 18 | [What changed](18-changes.md) | الفرق عن الـ PDF، والجديد بعد 1.12 | |

الكورس على **Terraform 1.12**، نسخة الامتحان. الأحدث دلوقتي 1.17، والفروق المهمة مكتوبة في [آخر درس](18-changes.md).

الـ output اللي في أمثلة `terraform_data` متسجل من تشغيل حقيقي على OpenTofu 1.11 (نفس المحرك تقريباً)، واسم الأداة متغيّر لـ Terraform. أمثلة AWS متراجعة كـ syntax بس، مااتشغلتش.

## Resources

- [Docs](https://developer.hashicorp.com/terraform/docs) · [Registry](https://registry.terraform.io) · [Install](https://developer.hashicorp.com/terraform/install) · [Study path (004)](https://developer.hashicorp.com/terraform/tutorials/certification-004/associate-study-004)

Next: [01 · Introduction & IaC](01-introduction.md)
