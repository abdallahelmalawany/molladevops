---
tags:
  - Linux
  - RHCSA
  - RH124
  - Cheat sheet
---

# Linux SysAdmin I — Cheat Sheet

## Shell & files

| Task | Command |
|---|---|
| أنا فين / مين | `pwd` · `whoami` · `id` · `hostnamectl` |
| تنقّل | `cd DIR` · `cd ..` · `cd -` · `cd` |
| اعرض | `ls -lah` · `cat` · `less` · `head -n 5` · `tail -f` |
| اعمل / انسخ / انقل / امسح | `mkdir -p` · `cp -a` · `mv` · `rm -r` |
| Links | `ln TARGET NAME` · `ln -s TARGET NAME` |
| Patterns | `*` `?` `[a-c]` `{1..5}` `$(cmd)` |
| History | `history` · `!!` · `Ctrl+R` |
| Help | `cmd --help` · `man 5 passwd` · `man -k word` |

## Redirection & Vim

| Task | Syntax |
|---|---|
| اكتب / زوّد | `>` · `>>` |
| الأخطاء | `2> file` · `2> /dev/null` · `&> all.log` |
| Pipe | `cmd1 | cmd2` · `cmd | tee file` · `… | sudo tee -a /etc/file` |
| Vim | `i` · `Esc` · `:wq` · `:q!` · `dd` · `yy` `p` · `u` · `/word` · `:%s/a/b/g` |

## Users & permissions

| Task | Command |
|---|---|
| User جديد | `useradd -u 1500 -G devs -s /bin/bash ali` · `passwd ali` |
| زوّد group | `usermod -aG wheel ali` |
| Lock / unlock | `usermod -L ali` · `usermod -U ali` |
| Aging | `chage -M 90 -d 0 ali` · `chage -l ali` |
| امسح | `userdel -r ali` |
| sudo | `visudo -f /etc/sudoers.d/FILE` |
| Mode | `chmod 750 f` · `chmod g+w f` · `chmod -R g+rX d` |
| Owner | `chown ali:devs f` |
| فولدر مشترك | `chmod 2770 d` (setgid) · `1777` (sticky) |
| Defaults | `umask 0027` |

## Processes & services

| Task | Command |
|---|---|
| اعرض | `ps aux --sort=-%cpu` · `top` · `pgrep -l NAME` |
| Signals | `kill PID` · `kill -9 PID` · `pkill NAME` · `pkill -u ali` |
| Jobs | `cmd &` · `Ctrl+Z` · `jobs` · `bg` · `fg` |
| Load | `uptime` ÷ `nproc` |
| دلوقتي | `systemctl start/stop/restart/reload NAME` |
| مع الـ boot | `systemctl enable --now NAME` · `disable --now` |
| امنع | `systemctl mask NAME` |
| حالة | `systemctl status NAME` · `systemctl --failed` |
| بعد تعديل unit | `systemctl daemon-reload` |

## Logs & time

| Task | Command |
|---|---|
| Service | `journalctl -u NAME -e` |
| أخطاء الـ boot ده | `journalctl -p err -b` |
| Live | `journalctl -f` · `tail -f /var/log/messages` |
| بالوقت | `journalctl --since "1 hour ago"` |
| Login / sudo | `/var/log/secure` |
| Persistent journal | `mkdir -p /var/log/journal` + `journalctl --flush` |
| Time | `timedatectl set-timezone Africa/Cairo` · `chronyc sources` |

## Network & SSH

| Task | Command |
|---|---|
| Status | `ip -br addr` · `ip route` · `ss -tlnp` |
| Static IP | `nmcli con add con-name X type ethernet ifname IF ipv4.method manual ipv4.addresses A/P ipv4.gateway G ipv4.dns D` |
| طبّق | `nmcli con mod X …` ثم `nmcli con up X` |
| نسيت الـ options | `nmtui` ثم `nmcli con up X` |
| Hostname | `hostnamectl set-hostname NAME` |
| DNS test | `getent hosts NAME` · `dig NAME` |
| Keys | `ssh-keygen -t ed25519` · `ssh-copy-id user@host` |
| Check config | `sshd -t` · `sshd -T` |

## Software & storage

| Task | Command |
|---|---|
| Register | `subscription-manager register` |
| Packages | `dnf install/remove/update NAME` · `dnf search` · `dnf provides '*/cmd'` |
| ارجع خطوة | `dnf history undo ID` |
| اسأل | `rpm -qf FILE` · `rpm -ql PKG` · `rpm -qc PKG` |
| Disks | `lsblk -f` · `df -h` · `du -sh DIR` · `df -i` |
| Mount | `mount UUID=… /mnt` · `umount /mnt` · `lsof +D /mnt` |
| Find | `find / -user ali -size +10M -mtime -7 -exec CMD {} \;` |
| Archive | `tar -czf a.tar.gz DIR` · `tar -tf` · `tar -xzf a.tar.gz -C DIR` |
| Copy | `rsync -av SRC/ user@host:/DST/` · `scp` |

## ملفات لازم تعرفها

| File | فيه |
|---|---|
| `/etc/passwd` `/etc/shadow` `/etc/group` | users و groups |
| `/etc/login.defs` | الـ defaults للـ users الجداد |
| `/etc/sudoers.d/` | قواعد sudo |
| `/etc/ssh/sshd_config.d/` | SSH server |
| `/etc/systemd/system/` | الـ units بتاعتك |
| `/etc/hosts` `/etc/resolv.conf` `/etc/hostname` | الأسماء |
| `/etc/NetworkManager/system-connections/` | network profiles (RHEL 9 / 10) |
| `/etc/yum.repos.d/` | الـ repositories |
| `/etc/chrony.conf` | NTP |
| `/var/log/` | الـ logs |

## 10 أخطاء بتضيّع درجات (وسيرفرات)

1. `start` من غير `enable`.
2. `usermod -G` من غير `-a`.
3. `nmcli con mod` من غير `con up`.
4. `ipv4.method` لسه `auto`.
5. `>` بدل `>>` على ملف config.
6. `chmod 777` علشان "تشتغل".
7. تقفل SSH passwords قبل ما تجرّب الـ key.
8. تعدّل unit من غير `daemon-reload`.
9. `kill -9` أول حاجة.
10. ماتعملش **reboot** تتأكد بيه إن كل حاجة ثابتة.

Previous: [15 · Review](15-review.md) · Back to [course home](index.md)
