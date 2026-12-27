---
tags:
  - Linux
  - RHCSA
  - RH134
---

# Containers as Services: Quadlet

<span class="exam-tag">Playlist: Chapter 12 · Part 2</span>

!!! abstract "الدرس ده في 30 ثانية"
    - عايز container يقوم مع الـ boot؟ خليه **systemd service**.
    - الجديد: **Quadlet**. ملف `web.container` صغير و systemd يعمل الباقي.
    - rootless في `~/.config/containers/systemd/`، ومعاه `loginctl enable-linger`.
    - `podman generate systemd` اللي في الفيديو طريقة قديمة.

## 1. الملف

```ini
# ~/.config/containers/systemd/web.container
[Unit]
Description=Web server

[Container]
Image=registry.access.redhat.com/ubi10/httpd-24:latest
ContainerName=web
PublishPort=8080:8080
Volume=%h/web:/var/www/html:Z
Environment=TZ=Africa/Cairo

[Service]
Restart=always

[Install]
WantedBy=default.target
```

كل سطر = option كنت بتكتبه في `podman run`. و `%h` = الـ home.

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 240" role="img" aria-label="Quadlet turns a small file into a service">
<marker id="m151" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="30" y="90" width="180" height="60" rx="3"/><text class="vz-label" x="120" y="116.5" text-anchor="middle">web.container</text><text class="vz-sub" x="120" y="134.5" text-anchor="middle">you write this</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="270" y="90" width="180" height="60" rx="3"/><text class="vz-label" x="360" y="116.5" text-anchor="middle">daemon-reload</text><text class="vz-sub" x="360" y="134.5" text-anchor="middle">the generator runs</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="210,120 267,120" marker-end="url(#m151)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="510" y="90" width="180" height="60" rx="3"/><text class="vz-label" x="600" y="116.5" text-anchor="middle">web.service</text><text class="vz-sub" x="600" y="134.5" text-anchor="middle">generated</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="450,120 507,120" marker-end="url(#m151)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="200" text-anchor="middle">start web.service, not web.container</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="200" text-anchor="middle">edit the .container file, then daemon-reload again</text></g>
</svg>
<ol class="mld-captions">
<li>الملف بتاعك.</li>
<li><code>daemon-reload</code> بيشغّل generator بتاع Podman.</li>
<li>وبيطلع service عادي. تديره بـ <code>systemctl</code> زي أي حاجة.</li>
<li>عايز تغيّر؟ عدّل ملفك إنت. الـ service بيتولّد كل مرة.</li>
</ol>
</div>

<div class="mld-term" data-title="start it" data-prompt="[ali@servera ~]$">
<pre class="cmd">mkdir -p ~/.config/containers/systemd</pre>
<pre class="cmd">cp web.container ~/.config/containers/systemd/</pre>
<pre class="cmd">systemctl --user daemon-reload</pre>
<pre class="cmd">systemctl --user start web.service</pre>
<pre class="cmd">systemctl --user is-active web.service</pre>
<pre class="out">active</pre>
<pre class="note">survive logout and start at boot</pre>
<pre class="cmd">loginctl enable-linger</pre>
<pre class="cmd">loginctl show-user ali --property=Linger</pre>
<pre class="out">Linger=yes</pre>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q"><code>systemctl --user enable web.service</code> طلّع error.</p>
<button>الـ SELinux</button>
<button>الـ service متولّد. الـ enable من <code>[Install]</code> في ملفك</button>
<button>لازم root</button>
<p class="why">وجود <code>WantedBy=</code> هو الـ enable. اكتبه وبعدين <code>daemon-reload</code>.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">الـ container شغال، بس بيقف لما <code>ali</code> يعمل logout.</p>
<button>Restart=always ناقصة</button>
<button><code>loginctl enable-linger</code></button>
<button>لازم tmux</button>
<p class="why">services الـ user بتقف مع آخر session. الـ linger بيخليها من الـ boot ومن غير login.</p>
</div>

## 2. root ولا user؟

| | Rootless | Root |
|---|---|---|
| المكان | `~/.config/containers/systemd/` | `/etc/containers/systemd/` |
| الأمر | `systemctl --user` | `systemctl` |
| `WantedBy=` | `default.target` | `multi-user.target` |
| محتاج linger | أيوه | لأ |

!!! warning "ادخل بـ SSH مش `su`"
    `systemctl --user` محتاج session حقيقية. `su - ali` بيطلع `Failed to connect to bus`. استخدم `ssh ali@localhost` أو `machinectl shell ali@`.

## 3. مش بيطلع service؟

```bash
/usr/lib/systemd/system-generators/podman-system-generator --user --dryrun
journalctl --user -u web.service -e
```

الأول بيوريك الـ service اللي هيتولّد، أو السطر الغلط. (جربناه على ملف زي اللي فوق، وبيطلّع `podman run` كامل.)

أنواع ملفات تانية: `.volume` و `.network` و `.pod` و `.build`. تشاور عليهم: `Volume=data.volume:/var/lib/data`.

## 4. الطريقة القديمة

في الفيديو:

```bash
podman generate systemd --name web --files --new
mv container-web.service ~/.config/systemd/user/
systemctl --user daemon-reload && systemctl --user enable --now container-web.service
```

هتقابلها على RHEL 8 و 9. Red Hat بتوصي بـ Quadlet بدالها.

## 5. التحديث

زوّد `AutoUpdate=registry` في `[Container]`، و:

```bash
podman auto-update --dry-run
systemctl --user enable --now podman-auto-update.timer
```

بيشد الـ image الجديدة، ولو الـ service ماقامتش بيرجع للقديمة.

## Exercises

خد `inventorydb` من [الدرس اللي فات](14-podman.md) وخليه يقوم مع الـ boot من غير ما `ali` يدخل.

??? success "Solution"

    ```ini
    # ~/.config/containers/systemd/inventorydb.container
    [Container]
    Image=IMAGE
    ContainerName=inventorydb
    PublishPort=13306:3306
    Volume=%h/db_data:/var/lib/mysql/data:Z
    Environment=MYSQL_USER=op1 MYSQL_PASSWORD=redhat1
    Environment=MYSQL_DATABASE=inventory MYSQL_ROOT_PASSWORD=redhat2

    [Service]
    Restart=always

    [Install]
    WantedBy=default.target
    ```

    ```bash
    podman rm -f inventorydb
    systemctl --user daemon-reload
    systemctl --user start inventorydb.service
    loginctl enable-linger
    sudo reboot
    # after the boot, from another machine
    ssh ali@servera podman ps
    ```

    في الشغل: الـ passwords في `podman secret create` و `Secret=`، مش في الملف.

## Quick recap

- [x] `.container` ← `daemon-reload` ← `.service`.
- [x] `[Install]` هو الـ enable.
- [x] `enable-linger`.
- [x] `--dryrun` للـ debug.

## Resources

- `man podman-systemd.unit` · [Quadlet docs](https://docs.podman.io/en/latest/markdown/podman-systemd.unit.5.html)

Previous: [14 · Containers](14-podman.md) · Next: [16 · Image mode](16-image-mode.md)
