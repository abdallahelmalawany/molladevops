---
tags:
  - Linux
  - RHCSA
  - RH134
---

# Linux System Administration II

كورس **Red Hat System Administration II (RH134)**: نص الـ **RHCSA** التاني، بعد [Linux I](../linux/index.md). مبني على الـ playlist بتاعة [Alaa Mohamed: RedHat Linux System Administration II (RHCSA) | V8 & 9](https://www.youtube.com/playlist?list=PLvbyo73L4vfslrED-KLJUyXOTDhIzvlCk) (15 فيديو)، ومتكمّل من **الـ outline الرسمي لـ RH134 على RHEL 10** و docs بتاعة Red Hat.

الشرح **مصري + English**: ملخص 30 ثانية، diagrams و terminals متحركة، quizzes، وتمارين بشكل الامتحان.

## الدروس

| # | Lesson | في الـ playlist |
|---|---|---|
| 01 | [Installing RHEL & Kickstart](01-install-kickstart.md) | Chapter 1 |
| 02 | [Shell scripts](02-shell-scripts.md) | Chapter 2 |
| 03 | [Regular expressions](03-regex.md) | Chapter 2 |
| 04 | [Scheduling: at, cron, timers](04-scheduling.md) | Chapter 3 |
| 05 | [Tuning performance](05-tuning.md) | Chapter 3 |
| 06 | [Access control lists](06-acls.md) | Chapter 4 |
| 07 | [SELinux](07-selinux.md) | Chapter 5 |
| 08 | [Partitions, file systems, swap](08-basic-storage.md) | Chapter 6 |
| 09 | [LVM](09-lvm.md) | Chapter 7 |
| 10 | [Stratis & VDO](10-stratis-vdo.md) | Chapter 8 (فيديوهين) |
| 11 | [NFS & autofs](11-nfs-autofs.md) | Chapter 9 |
| 12 | [Boot process & recovery](12-boot.md) | Chapter 10 |
| 13 | [Firewall & SELinux ports](13-network-security.md) | Chapter 11 |
| 14 | [Containers with Podman](14-podman.md) | Chapter 12 |
| 15 | [Containers as services: Quadlet](15-quadlet.md) | Chapter 12 |
| 16 | [RHEL image mode (bootc)](16-image-mode.md) | **زيادة**: من RH134 الجديد |
| 17 | [RHCSA practice labs](17-exam-labs.md) | **زيادة**: 6 labs |
| 18 | [Cheat sheet](18-cheatsheet.md) | **زيادة** |

## إيه اللي زاد عن الـ playlist؟

الـ playlist على RHEL 8/9، والامتحان والكورس الرسمي دلوقتي على **RHEL 10**. فزوّدنا:

- **systemd timers** جنب cron (04).
- **Quadlet** بدل `podman generate systemd` (15).
- **Image mode** (16).
- `lvcreate --type vdo` بدل أمر `vdo` القديم (10).
- تغيير الـ root password بـ `init=/bin/bash` (12).
- الفروق في Kickstart (01).

وفي الـ outline الرسمي مواضيع اتشرحت في الكورس الأول: [Logs](../linux/11-logs.md) و [Archiving والنقل](../linux/14-filesystems.md).

## اتجرب إيه؟

- اتشغّل فعلاً: الـ scripts، الـ regex، تحليل مواعيد الـ timers، الـ partitions و XFS و swap، `findmnt --verify`، الـ ACLs، `ksvalidator`، والـ Quadlet generator. بس على Linux مش RHEL، فأسماء الأجهزة وبعض الـ output متظبطين على شكل RHEL.
- ماتشغلش: كل حاجة محتاجة RHEL حقيقي. SELinux و firewalld و tuned و boot و autofs و Stratis و VDO و bootc، وإنشاء الـ LVs. الـ output بتاعهم مثال للشكل. **جرّبهم على VM.**

## محتاج إيه؟

- [Linux I](../linux/index.md) أو نفس مستواه.
- VM اتنين، وواحد فيهم عليه disk إضافي. وخد **snapshot** قبل دروس 08 و 09 و 12.
