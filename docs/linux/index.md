---
tags:
  - Linux
  - RHCSA
  - RH124
---

# Linux System Administration I

كورس **Red Hat System Administration I (RH124)** — أول خطوة لـ **RHCSA** — مبني على الـ playlist بتاعة [Alaa Mohamed: RedHat Linux System Administration I (RHCSA) | v8/9](https://www.youtube.com/playlist?list=PLvbyo73L4vfvxbFgbbCSNNWqO1HGvrws9) (18 فيديو)، ومراجَع على الـ outline الرسمي بتاع Red Hat.

الشرح **مصري + English**، وكل درس فيه:

- **Diagrams متحركة** خطوة بخطوة — دوس ▶ play أو امشي بالأسهم.
- **Terminal متحرك** بيكتب الأوامر قدامك ويطلع الـ output — وفيه زرار ↻ replay.
- **Quizzes** تفاعلية بتصحح لك على طول.
- Quick recap و resources في الآخر.

## الدروس

| # | Lesson | Status |
|---|---|---|
| 01 | [Introduction to Linux & RHEL](01-intro-rhel.md) | :material-check-circle: Done |
| 02 | Accessing the command line | Next |

باقي الدروس هتتضاف واحد ورا التاني مع الفيديوهات.

## الـ outline الرسمي (RH124)

```mermaid
flowchart LR
    A[Intro to RHEL] --> B[Command line] --> C[Help & docs] --> D[File-system hierarchy]
    D --> E[Managing files] --> F[Editing text] --> G[Redirection & pipes]
    G --> H[Users & groups] --> I[File permissions] --> J[Software: RPM / dnf]
    J --> K[Processes] --> L[Services: systemd] --> M[Networking] --> N[SSH]
```

الـ RH124 الحالي مبني على **RHEL 10**، والـ playlist على **RHEL 8/9**. أساسيات الـ sysadmin (أوامر، users، permissions، services، networking، SSH) هي هي تقريباً في التلاتة، ولما يكون فيه فرق مهم هنقوله.

## Prerequisites

- مفيش — الكورس بيبدأ من الصفر.
- جهاز تقدر تشغّل عليه VM (2 vCPU، 4 GB RAM كويس). الـ lab setup في [الدرس الأول](01-intro-rhel.md#8-lab).
