---
tags:
  - Linux
  - RHCSA
  - RH124
  - Hands-on labs
---

# Support Tools & Comprehensive Review

<span class="exam-tag">Lesson 15 · RH124</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **Web console (Cockpit)**: إدارة السيرفر من الـ browser على port **9090**.
    - **`sos report`**: يجمع كل المعلومات في ملف واحد تبعته للـ support.
    - **Red Hat Insights**: بيراجع سيرفراتك وينبهك قبل المشكلة.
    - وبعدهم **5 labs مراجعة** على الكورس كله بشكل الـ RHCSA.

## 1. Web console (Cockpit)

```bash
sudo dnf install -y cockpit
sudo systemctl enable --now cockpit.socket
sudo firewall-cmd --permanent --add-service=cockpit && sudo firewall-cmd --reload
# then open:  https://servera:9090
```

تدخل بنفس الـ user والـ password بتوع السيرفر، ومنها تشوف: الـ performance، logs، storage، networking، users، services، و terminal كامل. لاحظ إن اللي متفعّل هو الـ **socket**: الـ service نفسها بتشتغل بس لما حد يفتح الصفحة.

## 2. محتاج مساعدة من Red Hat؟

| Tool | بيعمل إيه |
|---|---|
| **Customer Portal** ([access.redhat.com](https://access.redhat.com/)) | knowledgebase، docs، تفتح case |
| `sudo sos report` | يجمع logs و configs في `/var/tmp/sosreport-….tar.xz` ومعاه checksum |
| `sudo insights-client --register` | يسجّل السيرفر في Insights (security، performance، stability) |
| RHEL Lightspeed command-line assistant | تسأل بالكلام من الـ terminal: `c "how do I extend an XFS file system?"` (package: `command-line-assistant`، RHEL 9.6+ و 10) |

!!! warning "راجع الـ sos report قبل ما تبعته"
    فيه hostnames و IPs و configs. استخدم `sos report --clean` علشان يخفي الـ IPs والأسماء.

## 3. خريطة الكورس كله

<div class="mld-stepper" data-interval="2600">
<svg viewBox="0 0 720 280" role="img" aria-label="Everything in RH124 on one server">
  <rect class="vz-box" x="15" y="15" width="690" height="250" rx="16" stroke-dasharray="8 6"/>
  <text class="vz-sub" x="32" y="38">one RHEL server</text>
  <g data-step="1" class="keep"><rect class="vz-box vz-shell" x="35" y="52" width="200" height="56" rx="10"/><text class="vz-label" x="135" y="76" text-anchor="middle">Shell &amp; files</text><text class="vz-sub" x="135" y="95" text-anchor="middle">lessons 02–05</text></g>
  <g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="260" y="52" width="200" height="56" rx="10"/><text class="vz-label" x="360" y="76" text-anchor="middle">Users &amp; permissions</text><text class="vz-sub" x="360" y="95" text-anchor="middle">lessons 06–07</text></g>
  <g data-step="3" class="keep"><rect class="vz-box vz-app" x="485" y="52" width="200" height="56" rx="10"/><text class="vz-label" x="585" y="76" text-anchor="middle">Processes &amp; services</text><text class="vz-sub" x="585" y="95" text-anchor="middle">lessons 08–09</text></g>
  <g data-step="4" class="keep"><rect class="vz-box vz-shell" x="35" y="124" width="200" height="56" rx="10"/><text class="vz-label" x="135" y="148" text-anchor="middle">SSH &amp; network</text><text class="vz-sub" x="135" y="167" text-anchor="middle">lessons 10, 12</text></g>
  <g data-step="5" class="keep"><rect class="vz-box vz-kernel" x="260" y="124" width="200" height="56" rx="10"/><text class="vz-label" x="360" y="148" text-anchor="middle">Logs &amp; time</text><text class="vz-sub" x="360" y="167" text-anchor="middle">lesson 11</text></g>
  <g data-step="6" class="keep"><rect class="vz-box vz-app" x="485" y="124" width="200" height="56" rx="10"/><text class="vz-label" x="585" y="148" text-anchor="middle">Software &amp; storage</text><text class="vz-sub" x="585" y="167" text-anchor="middle">lessons 13–14</text></g>
  <g data-step="7" class="keep"><rect class="vz-chip" x="180" y="205" width="360" height="36" rx="10"/><text class="vz-chip-text" x="360" y="228" text-anchor="middle" style="font-size:14px">you can run a server on your own</text></g>
</svg>
<ol class="mld-captions">
<li>بتتحرك في السيستم وتتعامل مع الملفات والنصوص من الـ command line.</li>
<li>بتحدد مين يدخل ويقدر يعمل إيه.</li>
<li>بتشوف إيه شغال وتتحكم في الـ services.</li>
<li>بتوصل من بعيد بأمان وتظبط الـ network.</li>
<li>بتعرف حصل إيه وإمتى.</li>
<li>بتسطّب وتحدّث وتدير المساحة.</li>
<li>ده كله مع بعض = شغل الـ Linux sysadmin اليومي، وأساس الـ RH134 والـ RHCSA.</li>
</ol>
</div>

## 4. Review labs

جرّب كل lab على VM من غير ما تبص على الحل، وبوقت. وبعد ما تخلص اعمل **reboot** واتأكد إن كل حاجة لسه شغالة — ده اللي بيتقيّم في الامتحان.

### Lab 1 — Files & text (10 دقايق)

1. اعمل `/home/student/grading` وجواها `grade1` و `grade2` و `grade3`.
2. آخر 3 سطور من `/etc/services` تروح في `grade2`.
3. السطور اللي فيها `student` من `/etc/passwd` تتزوّد في آخر `grade3` من غير تكرار.

??? success "Solution"

    ```bash
    mkdir -p ~/grading && cd ~/grading
    touch grade{1..3}
    tail -n 3 /etc/services > grade2
    grep student /etc/passwd | sort -u >> grade3
    ```

### Lab 2 — Users & permissions (15 دقيقة)

1. group `database` بـ GID 50000، و user `dbadmin1` primary group بتاعه عادي و supplementary `database`.
2. الـ password ينتهي كل 90 يوم، ويتغير في أول login.
3. `dbadmin1` و الـ group ليهم sudo كامل.
4. `/srv/db`: الـ group بس يقرا ويكتب، والملفات الجديدة تتبع الـ group.

??? success "Solution"

    ```bash
    sudo groupadd -g 50000 database
    sudo useradd -G database dbadmin1
    sudo passwd dbadmin1
    sudo chage -M 90 -d 0 dbadmin1
    echo '%database ALL=(ALL) ALL' | sudo tee /etc/sudoers.d/database
    sudo visudo -c
    sudo mkdir -p /srv/db
    sudo chown :database /srv/db
    sudo chmod 2770 /srv/db
    ls -ld /srv/db
    ```

### Lab 3 — Services, processes & logs (15 دقيقة)

1. فيه process بتاكل CPU (اعملها: `sha1sum /dev/zero &`). لاقيها واقفلها.
2. خلي `httpd` شغال دلوقتي ومع الـ boot.
3. خلي الـ journal persistent.
4. الـ timezone يبقى `Africa/Cairo`.

??? success "Solution"

    ```bash
    ps aux --sort=-%cpu | head -n 3
    pkill sha1sum

    sudo dnf install -y httpd
    sudo systemctl enable --now httpd

    sudo mkdir -p /var/log/journal
    sudo systemd-tmpfiles --create --prefix /var/log/journal
    sudo journalctl --flush

    sudo timedatectl set-timezone Africa/Cairo
    ```

### Lab 4 — Network & SSH (15 دقيقة)

1. Connection اسمه `static-lab` بـ IP ثابت وgateway وDNS مناسبين للـ lab بتاعك، ويشتغل مع الـ boot.
2. الـ hostname `review.lab.example.com`.
3. Login بالـ key، وroot login مقفول، والـ passwords مقفولة.

??? success "Solution"

    ```bash
    sudo nmcli con add con-name static-lab type ethernet ifname enp1s0 \
      ipv4.method manual ipv4.addresses 172.25.250.11/24 \
      ipv4.gateway 172.25.250.254 ipv4.dns 172.25.250.220 connection.autoconnect yes
    sudo nmcli con up static-lab
    sudo hostnamectl set-hostname review.lab.example.com

    # from the client
    ssh-keygen -t ed25519
    ssh-copy-id student@172.25.250.11

    # on the server, with the first session still open
    printf 'PermitRootLogin no\nPasswordAuthentication no\n' | sudo tee /etc/ssh/sshd_config.d/00-hardening.conf
    sudo sshd -t && sudo systemctl reload sshd
    ```

### Lab 5 — Software & storage (15 دقيقة)

1. لاقي وسطّب الـ package اللي فيها الأمر `dig`.
2. الملفات الأكبر من 10 MB في `/usr` تتكتب في `/root/big-files.txt`.
3. backup مضغوط بـ xz من `/etc/ssh` في `/root/ssh-backup.tar.xz`، وفكه في `/tmp/restore`.
4. لو عندك disk تاني عليه file system: ركّبه على `/mnt/data` بالـ UUID.

??? success "Solution"

    ```bash
    sudo dnf provides '*bin/dig'
    sudo dnf install -y bind-utils

    sudo sh -c 'find /usr -type f -size +10M > /root/big-files.txt'

    sudo tar -cJf /root/ssh-backup.tar.xz /etc/ssh
    sudo mkdir -p /tmp/restore
    sudo tar -xJf /root/ssh-backup.tar.xz -C /tmp/restore

    lsblk -f
    sudo mkdir -p /mnt/data
    sudo mount UUID="PUT-THE-UUID-HERE" /mnt/data
    ```

## 5. تكمّل إزاي؟

| بعد RH124 | الموضوع |
|---|---|
| [**RH134** · Linux II](../linux2/index.md) | bash scripts، cron / timers، tuning، SELinux، partitions، LVM، `fstab`، NFS، boot troubleshooting، firewall، containers |
| **EX200** | امتحان الـ **RHCSA** — عملي 100% على VMs. راجع الـ [objectives الرسمية](https://www.redhat.com/en/services/training/ex200-red-hat-certified-system-administrator-rhcsa-exam) والـ RHEL version قبل ما تحجز |

## Resources

- [Cockpit project](https://cockpit-project.org/) · `man 1 sos-report`
- [Red Hat Insights documentation](https://docs.redhat.com/en/documentation/red_hat_insights/)
- [RHEL 9 documentation](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9) · [RHEL 10 documentation](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10)

Previous: [14 · File systems](14-filesystems.md) · Next: [Cheat sheet](16-cheatsheet.md)
