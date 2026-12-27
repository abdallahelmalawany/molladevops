---
tags:
  - Linux
  - RHCSA
  - RH134
---

# RHCSA Practice Labs

<span class="exam-tag">Review · الكورسين مع بعض</span>

!!! abstract "إزاي تستخدم الصفحة"
    - امتحان RHCSA (**EX200**) كله عملي، وعلى **RHEL 10** دلوقتي. من غير نت ومن غير ورق. `man` بس.
    - كل حاجة لازم **تعيش بعد reboot**. اعمل reboot في الآخر دايماً.
    - اعمل VM، خد snapshot، حل، وارجع للـ snapshot وحل تاني أسرع.

الأسئلة دي من تأليفنا على الأهداف المعلنة. مش أسئلة امتحان حقيقية.

## الـ lab

VM اتنين (`servera`, `serverb`) بـ RHEL 10 أو CentOS Stream 10 أو Rocky/Alma 10، وعلى `servera` disk تاني فاضي 10 GB (`/dev/vdb`). التفاصيل في [الكورس الأول](../linux/01-intro-rhel.md#8-lab).

## Lab 1: أنقذ السيرفر (10 دقايق)

مش عارف الـ root password. غيّره لـ `redhat`، وخلي الـ default target هو `multi-user`.

??? success "Solution"

    ```bash
    # GRUB: e -> add  init=/bin/bash  to the linux line -> Ctrl+X
    mount -o remount,rw /
    passwd root
    touch /.autorelabel
    exec /sbin/init

    # after logging in
    systemctl set-default multi-user.target
    ```

## Lab 2: Storage (25 دقيقة)

على `/dev/vdb`:

1. Partition حجمه 1 GiB، ext4، label `docs`، على `/docs`، دايم **بالـ label**.
2. VG اسمه `vgdata` بـ PE حجمه 16 MiB من partition حجمه 4 GiB.
3. LV اسمه `lvweb` بـ **60 extent**، XFS، على `/web`، دايم.
4. Swap إضافي 512 MiB، دايم.
5. وبعدين: كبّر `lvweb` لـ 1500 MiB والداتا موجودة.

??? success "Solution"

    ```bash
    parted -s /dev/vdb mklabel gpt \
      mkpart docs ext4 1MiB 1025MiB \
      mkpart lvm 1025MiB 5121MiB set 2 lvm on \
      mkpart swap linux-swap 5121MiB 5633MiB
    udevadm settle

    mkfs.ext4 -L docs /dev/vdb1
    pvcreate /dev/vdb2
    vgcreate -s 16M vgdata /dev/vdb2
    lvcreate -n lvweb -l 60 vgdata              # 60 x 16 = 960 MiB
    mkfs.xfs /dev/vgdata/lvweb
    mkswap /dev/vdb3

    mkdir -p /docs /web
    cat >> /etc/fstab <<EOT
    LABEL=docs          /docs  ext4  defaults  0 2
    /dev/vgdata/lvweb   /web   xfs   defaults  0 0
    UUID=$(lsblk -no UUID /dev/vdb3)  none  swap  defaults  0 0
    EOT
    findmnt --verify && systemctl daemon-reload
    mount -a && swapon -a

    lvextend -r -L 1500M /dev/vgdata/lvweb      # rounds up to 1504 MiB
    df -h /docs /web; swapon --show
    ```

## Lab 3: Web server على بورت غريب (15 دقيقة)

Apache يخدم `/web` على بورت **8282**، ويتفتح من `serverb`. SELinux **enforcing**.

??? success "Solution"

    ```bash
    dnf install -y httpd
    echo hello > /web/index.html
    cat > /etc/httpd/conf.d/web.conf <<'EOT'
    Listen 8282
    <VirtualHost *:8282>
        DocumentRoot /web
    </VirtualHost>
    <Directory /web>
        Require all granted
    </Directory>
    EOT
    semanage fcontext -a -t httpd_sys_content_t '/web(/.*)?'
    restorecon -Rv /web
    semanage port -a -t http_port_t -p tcp 8282
    firewall-cmd --permanent --add-port=8282/tcp && firewall-cmd --reload
    systemctl enable --now httpd
    curl localhost:8282            # then again from serverb
    ```

## Lab 4: Automation (20 دقيقة)

1. script `/usr/local/bin/bigfiles`: ياخد فولدر، ويكتب في `/root/big.txt` الملفات الأكبر من 10 MB. من غير argument: usage و exit 1.
2. يشتغل كل يوم أحد 03:15 لـ root على `/var`.
3. `mona` مرة واحدة بكرة 9 الصبح: `echo hi`.
4. الـ tuned profile هو الـ recommended.

??? success "Solution"

    ```bash
    cat > /usr/local/bin/bigfiles <<'EOT'
    #!/bin/bash
    if [ $# -ne 1 ] || [ ! -d "$1" ]; then
        echo "usage: $0 DIRECTORY" >&2
        exit 1
    fi
    find "$1" -xdev -type f -size +10M > /root/big.txt
    EOT
    chmod +x /usr/local/bin/bigfiles

    echo '15 3 * * 0 root /usr/local/bin/bigfiles /var' > /etc/cron.d/bigfiles
    systemctl enable --now atd
    su - mona -c "echo 'echo hi' | at 09:00 tomorrow"
    tuned-adm profile "$(tuned-adm recommend)"
    ```

## Lab 5: NFS و autofs (15 دقيقة)

`serverb` عليه `/exports/home/{ali,mona}`. خليهم يظهروا على `servera` تحت `/remote/ali` و `/remote/mona` عند الطلب.

??? success "Solution"

    ```bash
    dnf install -y autofs nfs-utils
    echo '/remote /etc/auto.remote'               > /etc/auto.master.d/remote.autofs
    echo '* -rw,sync serverb:/exports/home/&'     > /etc/auto.remote
    systemctl enable --now autofs
    ls /remote/ali
    ```

## Lab 6: Container service (15 دقيقة)

كـ `ali`: web container على 8080، المحتوى من `~/site`، ويقوم مع الـ boot من غير login.

??? success "Solution"

    ```bash
    ssh ali@localhost
    mkdir -p ~/site ~/.config/containers/systemd && echo hi > ~/site/index.html
    cat > ~/.config/containers/systemd/site.container <<'EOT'
    [Container]
    Image=registry.access.redhat.com/ubi10/httpd-24:latest
    PublishPort=8080:8080
    Volume=%h/site:/var/www/html:Z

    [Service]
    Restart=always

    [Install]
    WantedBy=default.target
    EOT
    systemctl --user daemon-reload
    systemctl --user start site.service
    loginctl enable-linger
    curl localhost:8080
    ```

## Checklist قبل ما تسلّم

- [ ] `reboot`، والكل لسه شغال؟
- [ ] `getenforce` ← Enforcing
- [ ] `findmnt --verify` · `swapon --show`
- [ ] `systemctl --failed` فاضية
- [ ] `systemctl is-enabled` لكل service
- [ ] `firewall-cmd --list-all` (بعد الـ reload)
- [ ] كل اسم وحجم زي المكتوب **بالحرف**

<div class="mld-quiz" data-answer="1">
<p class="q">فاضل 20 دقيقة و 3 أسئلة. و reboot بياخد دقيقتين.</p>
<button>كمّل لآخر ثانية</button>
<button>سيب 10 دقايق لـ reboot ومراجعة</button>
<button>ماتعملش reboot خالص</button>
<p class="why">سطر fstab غلط ممكن يخلي الجهاز مايقومش، وتخسر كل اللي عملته.</p>
</div>

## فين كل هدف؟

| الهدف | الدرس |
|---|---|
| Tools, permissions, users, SSH | [الكورس الأول](../linux/index.md) |
| RPM, repos, Flatpak | [Linux I · 13](../linux/13-software.md) |
| Logs و journal دايم، وقت | [Linux I · 11](../linux/11-logs.md) |
| tar و scp و rsync | [Linux I · 14](../linux/14-filesystems.md) |
| Network config | [Linux I · 12](../linux/12-networking.md) |
| Scripts, regex | [02](02-shell-scripts.md) · [03](03-regex.md) |
| at, cron, timers | [04](04-scheduling.md) |
| Tuning, nice | [05](05-tuning.md) |
| Partitions, LVM, swap | [08](08-basic-storage.md) · [09](09-lvm.md) |
| NFS, autofs | [11](11-nfs-autofs.md) |
| Boot, targets, root password | [12](12-boot.md) |
| Firewall, SELinux | [07](07-selinux.md) · [13](13-network-security.md) |

الأهداف الحالية المنشورة مابتذكرش containers صراحةً، بس هي في RH134. راجع [الصفحة الرسمية](https://www.redhat.com/en/services/training/ex200-red-hat-certified-system-administrator-rhcsa-exam) قبل ما تحجز، لأنها بتتغير.

Previous: [16 · Image mode](16-image-mode.md) · Next: [18 · Cheat sheet](18-cheatsheet.md)
