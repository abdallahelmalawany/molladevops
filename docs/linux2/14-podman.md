---
tags:
  - Linux
  - RHCSA
  - RH134
---

# Containers with Podman

<span class="exam-tag">Playlist: Chapter 12 · Part 1</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **Podman** = نفس أوامر Docker، من غير daemon ومن غير root.
    - `podman run -d --name web -p 8080:8080 IMAGE`.
    - الداتا جوه الـ container بتروح معاه. عايزها؟ **volume**، ومعاه `:Z` علشان SELinux.
    - rootless: كل user ليه containers بتاعته. `sudo podman ps` عالم تاني.
    - `skopeo` يبص على image من غير ما ينزّلها.

## 1. Container ولا VM؟

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 280" role="img" aria-label="Containers share the host kernel">
<marker id="m141" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="40" y="200" width="280" height="50" rx="3"/><text class="vz-label" x="180" y="230" text-anchor="middle">hypervisor</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="40" y="60" width="130" height="130" rx="3"/><text class="vz-label" x="105" y="113" text-anchor="middle">VM 1</text><text class="vz-sub" x="105" y="131" text-anchor="middle">own kernel</text><text class="vz-sub" x="105" y="149" text-anchor="middle">GBs, minutes</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="190" y="60" width="130" height="130" rx="3"/><text class="vz-label" x="255" y="121.5" text-anchor="middle">VM 2</text><text class="vz-sub" x="255" y="139.5" text-anchor="middle">own kernel</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="400" y="200" width="280" height="50" rx="3"/><text class="vz-label" x="540" y="230" text-anchor="middle">one RHEL kernel</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="400" y="60" width="85" height="130" rx="3"/><text class="vz-label" x="442.5" y="121.5" text-anchor="middle">web</text><text class="vz-sub" x="442.5" y="139.5" text-anchor="middle">a process</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="497" y="60" width="85" height="130" rx="3"/><text class="vz-label" x="539.5" y="121.5" text-anchor="middle">db</text><text class="vz-sub" x="539.5" y="139.5" text-anchor="middle">a process</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="595" y="60" width="85" height="130" rx="3"/><text class="vz-label" x="637.5" y="121.5" text-anchor="middle">cache</text><text class="vz-sub" x="637.5" y="139.5" text-anchor="middle">a process</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="30" text-anchor="middle">namespaces hide, cgroups limit, SELinux isolates</text></g>
</svg>
<ol class="mld-captions">
<li>كل VM فيها نظام كامل.</li>
<li>الـ container مجرد <b>process</b> على نفس الـ kernel، بس شايفة ملفات وشبكة لوحدها.</li>
<li>العزل من حاجات إنت عارفها: namespaces و cgroups و SELinux.</li>
</ol>
</div>

## 2. الأوامر

<div class="mld-term" data-title="first container" data-prompt="[ali@servera ~]$">
<pre class="cmd">sudo dnf install -y container-tools</pre>
<pre class="cmd">skopeo inspect docker://registry.access.redhat.com/ubi10/httpd-24 | grep -m1 Name</pre>
<pre class="cmd">podman run -d --name web -p 8080:8080 registry.access.redhat.com/ubi10/httpd-24</pre>
<pre class="cmd">podman ps</pre>
<pre class="out">CONTAINER ID  IMAGE                    STATUS        PORTS                   NAMES
7d1f0c2a9b31  .../ubi10/httpd-24       Up 4 seconds  0.0.0.0:8080-&gt;8080/tcp  web</pre>
<pre class="cmd">curl -s -o /dev/null -w '%{http_code}\n' localhost:8080</pre>
<pre class="out">403</pre>
<pre class="note">403 is fine here: there is no index page yet</pre>
<pre class="cmd">podman logs web | tail -n 2</pre>
<pre class="cmd">podman exec -it web bash</pre>
<pre class="cmd">podman stop web &amp;&amp; podman rm web</pre>
</div>

| | |
|---|---|
| `podman images` · `podman pull` · `podman rmi` | الـ images |
| `podman ps -a` | كلهم، حتى اللي وقف |
| `podman run -it --rm IMAGE bash` | جرّب وامسح |
| `podman run -e KEY=value` | environment |
| `podman inspect web` | كل التفاصيل |
| `podman cp file web:/tmp/` | انسخ |

(`registry.redhat.io` محتاج `podman login`، و `registry.access.redhat.com` لأ.)

<div class="mld-quiz" data-answer="1">
<p class="q">الـ container بيقف أول ما يبدأ. أول أمرين؟</p>
<button>reboot</button>
<button><code>podman ps -a</code> و <code>podman logs NAME</code></button>
<button><code>podman pull</code> تاني</button>
<p class="why">الأول يقولك وقف بأنهي exit code، والتاني ليه. غالباً متغير ناقص (زي <code>MYSQL_ROOT_PASSWORD</code>).</p>
</div>

## 3. الداتا

```bash
mkdir -p ~/web && echo '<h1>hello</h1>' > ~/web/index.html
podman run -d --name web -p 8080:8080 -v ~/web:/var/www/html:Z \
  registry.access.redhat.com/ubi10/httpd-24
curl localhost:8080
```

`:Z` بيحط الـ label الصح (`container_file_t`) على الفولدر للـ container ده بس. و `:z` لو كذا container هيشاركوه. من غيرهم: `Permission denied`.

!!! danger "ماتحطش `:Z` على فولدر كبير أو بتاع النظام"
    بيغيّر الـ labels **على الجهاز نفسه**. `-v /home:/home:Z` هيبوّظ الـ login.

### rootless والـ UIDs

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 250" role="img" aria-label="User namespaces map IDs">
<marker id="m142" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="60" y="50" width="250" height="50" rx="3"/><text class="vz-label" x="185" y="80" text-anchor="middle">container: root (0)</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="410" y="50" width="250" height="50" rx="3"/><text class="vz-label" x="535" y="80" text-anchor="middle">host: ali (1000)</text></g>
<g data-step="1" class="keep"><polyline class="vz-arrow" points="310,75 407,75" marker-end="url(#m142)"/></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="60" y="130" width="250" height="50" rx="3"/><text class="vz-label" x="185" y="160" text-anchor="middle">container: mysql (27)</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="410" y="130" width="250" height="50" rx="3"/><text class="vz-label" x="535" y="151.5" text-anchor="middle">host: 100026</text><text class="vz-sub" x="535" y="169.5" text-anchor="middle">nobody you know</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="310,155 407,155" marker-end="url(#m142)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="220" text-anchor="middle">podman unshare chown 27:27 ~/db</text></g>
</svg>
<ol class="mld-captions">
<li>root جوه الـ container = <b>إنت</b> بره. مش root الجهاز. ده الأمان كله.</li>
<li>user تاني جوه = رقم كبير غريب بره. فمش هيعرف يكتب في فولدرك.</li>
<li>الحل: غيّر الصاحب <b>من جوه الـ namespace</b>.</li>
</ol>
</div>

و rootless مابيقدرش يفتح بورت تحت **1024**. استخدم 8080.

<div class="mld-quiz" data-answer="1">
<p class="q">MariaDB container rootless بيقول Permission denied على الـ volume، ومعاه <code>:Z</code>.</p>
<button>setenforce 0</button>
<button>الـ UID: <code>podman unshare chown 27:27 ~/db</code></button>
<button>chmod 777</button>
<p class="why"><code>:Z</code> حل SELinux. فاضل الـ ownership.</p>
</div>

## 4. اعمل image

```dockerfile
# Containerfile
FROM registry.access.redhat.com/ubi10/ubi-minimal
RUN microdnf install -y httpd && microdnf clean all
COPY index.html /var/www/html/
EXPOSE 80
CMD ["httpd", "-DFOREGROUND"]
```

```bash
podman build -t myweb:1.0 .
podman run -d -p 8080:80 myweb:1.0
```

CMD لازم يفضل في الـ **foreground**. لو عمل نفسه daemon، الـ container يقف فوراً.

## 5. أكتر من واحد

```bash
podman network create app
podman run -d --name db  --network app -e MYSQL_ROOT_PASSWORD=secret IMAGE_DB
podman run -d --name web --network app -p 8080:8080 IMAGE_WEB
```

على نفس الـ network بيلاقوا بعض **بالاسم** (`db`). الـ network الافتراضية مفيهاش DNS.

## Exercises

`ali`: شغّل MariaDB rootless اسمه `inventorydb`، الداتا في `~/db_data`، على بورت 13306.

??? success "Solution"

    ```bash
    mkdir ~/db_data
    podman login registry.redhat.io
    podman search registry.redhat.io/mariadb                  # pick a current image
    podman run --rm IMAGE id                                  # uid=27(mysql)
    podman unshare chown 27:27 ~/db_data

    podman run -d --name inventorydb -p 13306:3306 \
      -v ~/db_data:/var/lib/mysql/data:Z \
      -e MYSQL_USER=op1 -e MYSQL_PASSWORD=redhat1 \
      -e MYSQL_DATABASE=inventory -e MYSQL_ROOT_PASSWORD=redhat2 IMAGE

    podman ps && podman logs inventorydb | tail -n 3
    ```

    الـ container هيفضل بعد reboot؟ لأ. الدرس الجاي.

## Quick recap

- [x] `run -d --name -p -v :Z -e`.
- [x] `ps -a` و `logs`.
- [x] rootless: UIDs و بورت فوق 1024.
- [x] `podman unshare chown`.

## Resources

- `man podman-run` · [Podman docs](https://docs.podman.io/) · كورس [Kubernetes](../kubernetes/index.md)

Previous: [13 · Network security](13-network-security.md) · Next: [15 · Containers as services](15-quadlet.md)
