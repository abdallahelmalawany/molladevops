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

| # | Lesson | فيه إيه |
|---|---|---|
| 01 | [Introduction to Linux & RHEL](01-intro-rhel.md) | طبقات النظام، distributions، life cycle |
| 02 | [Accessing the command line](02-command-line.md) | prompt، options، Tab، history، SSH |
| 03 | [Files & file-system hierarchy](03-files.md) | الشجرة، paths، links و inodes، globbing |
| 04 | [Getting help](04-help.md) | `man`، sections، `man -k` |
| 05 | [Text, redirection, pipes & Vim](05-text-redirection.md) | stdin / stdout / stderr، Vim modes، variables |
| 06 | [Users & groups](06-users-groups.md) | passwd / shadow، sudo، password aging |
| 07 | [Permissions](07-permissions.md) | **chmod calculator تفاعلي**، setgid، umask |
| 08 | [Processes](08-processes.md) | fork / exec، states، signals، load average |
| 09 | [Services & systemd](09-services.md) | boot، start vs enable، unit files |
| 10 | [SSH](10-ssh.md) | keys handshake، hardening بأمان |
| 11 | [Logs & time](11-logs.md) | journald، rsyslog، chrony |
| 12 | [Networking](12-networking.md) | رحلة الـ packet، `nmcli` و `nmtui`، troubleshooting |
| 13 | [Software packages](13-software.md) | `dnf`، `rpm`، repositories |
| 14 | [File systems, search & archives](14-filesystems.md) | mount، disk full، `find`، `tar`، `rsync` |
| 15 | [Support tools & review labs](15-review.md) | Cockpit، sos، **5 labs** بشكل الـ RHCSA |
| 16 | [Cheat sheet](16-cheatsheet.md) | الكورس كله في صفحة + 10 أخطاء مشهورة |

ترتيب الدروس ماشي على مواضيع RH124 الرسمية. عناوين فيديوهات الـ playlist ماكانتش متاحة وقت الكتابة، فممكن رقم الدرس هنا يختلف عن رقم الفيديو.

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
