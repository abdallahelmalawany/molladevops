---
tags:
  - Linux
  - RHCSA
  - RH134
---

# Linux II Cheat Sheet

!!! abstract "لو هتفتكر 7 حاجات"
    1. `findmnt --verify` قبل أي reboot.
    2. `lvextend -r`.
    3. `semanage fcontext` + `restorecon`.
    4. `--permanent` + `--reload`.
    5. `init=/bin/bash` ← remount ← passwd ← `.autorelabel`.
    6. cron = مسارات كاملة.
    7. `loginctl enable-linger`.

## Scripts و regex

| | |
|---|---|
| Arguments | `$1` `$#` `"$@"` `$?` |
| Tests | `-f -d -r -z` · `-eq -ne -gt -lt` · `=` |
| اقرا ملف | `while IFS= read -r l; do ...; done < f` |
| افحص | `shellcheck x.sh` · `bash -x x.sh` |
| config نضيف | `grep -vE '^\s*(#\|$)' file` |
| أكتر IPs | `grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}' f \| sort \| uniq -c \| sort -rn` |

## Scheduling

| | |
|---|---|
| مرة | `at 21:00` · `atq` · `atrm N` |
| cron | `دقيقة ساعة يوم شهر أسبوع أمر` |
| ملف نظام | `/etc/cron.d/x` ومعاه الـ user |
| timer | `systemctl enable --now x.timer` · `list-timers` |
| راجع ميعاد | `systemd-analyze calendar "Mon *-*-* 02:00"` |

## Tuning و ACL

| | |
|---|---|
| Profile | `tuned-adm recommend` · `profile X` · `active` |
| Priority | `nice -n 10 cmd` · `renice -n 5 -p PID` |
| ACL | `setfacl -m u:ali:rw f` · `-x` · `-b` · `-R` |
| للجديد | `setfacl -d -m g:devs:rwx dir` |

## SELinux

| المشكلة | الحل |
|---|---|
| ملف في مكان غريب | `semanage fcontext -a -t TYPE '/dir(/.*)?'` ← `restorecon -Rv /dir` |
| service عايزة feature | `setsebool -P BOOL on` |
| بورت | `semanage port -a -t TYPE -p tcp N` |
| إيه اللي اتمنع؟ | `ausearch -m AVC -ts recent` |
| container volume | `:Z` |

## Storage

| | |
|---|---|
| Partition | `parted -s /dev/vdb mklabel gpt mkpart data xfs 1MiB 1GiB` |
| FS | `mkfs.xfs -L x` · `mkfs.ext4` |
| fstab | `UUID=... /data xfs defaults 0 0` |
| طبّق | `findmnt --verify && systemctl daemon-reload && mount -a` |
| Swap | `mkswap` ← fstab: `none swap defaults 0 0` ← `swapon -a` |
| LVM | `pvcreate` ← `vgcreate -s 8M` ← `lvcreate -n x -L 1G vg` |
| كبّر | `vgextend vg /dev/vdc1` · `lvextend -r -L +1G /dev/vg/x` |
| غيّر disk | `pvmove` ← `vgreduce` ← `pvremove` |
| VDO | `lvcreate --type vdo -n v -L 20G -V 60G vg` |
| Stratis fstab | `x-systemd.requires=stratisd.service` |

## NFS و autofs

```text
/etc/auto.master.d/x.autofs     /shares  /etc/auto.shares     (indirect)
                                /-       /etc/auto.direct     (direct)
/etc/auto.shares                *  -rw,sync  serverb:/exports/&
```

## Boot

| | |
|---|---|
| Target | `systemctl set-default` · `isolate` |
| مرة من GRUB | `systemd.unit=rescue.target` |
| Kernel args | `grubby --update-kernel=ALL --args="..."` |
| بعد مشكلة | `systemctl --failed` · `journalctl -b -1 -p err` |

## Firewall

| | |
|---|---|
| افتح | `firewall-cmd --permanent --add-service=http` ← `--reload` |
| مصدر | `--zone=internal --add-source=10.0.0.0/8` |
| شوف | `--list-all` · `--get-active-zones` |

## Containers

| | |
|---|---|
| شغّل | `podman run -d --name w -p 8080:8080 -v ~/d:/x:Z -e K=V IMG` |
| ليه وقف | `podman ps -a` · `podman logs w` |
| UIDs | `podman unshare chown 27:27 dir` |
| Service | `~/.config/containers/systemd/w.container` ← `systemctl --user daemon-reload` |
| Image mode | `bootc status` · `upgrade` · `switch` · `rollback` |

## قديم ← جديد

| في الفيديو (RHEL 8/9) | RHEL 10 |
|---|---|
| `vdo create` | `lvcreate --type vdo` |
| `podman generate systemd` | Quadlet |
| `rd.break` | `init=/bin/bash` |
| `authconfig` في Kickstart | `authselect` |
| `runc` | `crun` |

## Errors

| الرسالة | السبب |
|---|---|
| emergency mode في الـ boot | fstab |
| `Permission denied` وإنت root | SELinux |
| `No route to host` | firewall |
| `Failed to connect to bus` | `su` بدل `ssh` مع `--user` |
| `df` زي ما هو بعد `lvextend` | نسيت `-r` |
| `target is busy` | حد جوه: `lsof +D /dir` |

[الأول: Linux I cheat sheet](../linux/16-cheatsheet.md)
