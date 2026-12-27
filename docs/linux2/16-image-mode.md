---
tags:
  - Linux
  - RHCSA
  - RH134
---

# RHEL Image Mode (bootc)

<span class="exam-tag">مش في الـ playlist · من RH134 على RHEL 10</span>

!!! abstract "الدرس ده في 30 ثانية"
    - السيرفر **كله** container image: kernel و packages و config.
    - تكتب `Containerfile` ← `podman build` ← push ← السيرفر ياخدها.
    - تحديث: `bootc upgrade` + reboot. ندمت؟ `bootc rollback`.
    - `/usr` قراية بس. `/etc` و `/var` بتوعك.

الـ playlist على RHEL 8/9. ده موضوع زاد في RH134 مع RHEL 10.

## 1. الفرق

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 280" role="img" aria-label="Package mode versus image mode">
<marker id="m161" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-only="1"><rect class="vz-box vz-hw" x="40" y="50" width="180" height="60" rx="3"/><text class="vz-label" x="130" y="76.5" text-anchor="middle">web1</text><text class="vz-sub" x="130" y="94.5" text-anchor="middle">patched in May</text></g>
<g data-only="1"><rect class="vz-box vz-kernel" x="40" y="130" width="180" height="60" rx="3"/><text class="vz-label" x="130" y="156.5" text-anchor="middle">web2</text><text class="vz-sub" x="130" y="174.5" text-anchor="middle">someone edited it</text></g>
<g data-only="1"><rect class="vz-box vz-hw" x="40" y="210" width="180" height="50" rx="3"/><text class="vz-label" x="130" y="231.5" text-anchor="middle">web3</text><text class="vz-sub" x="130" y="249.5" text-anchor="middle">???</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="480" y="150" text-anchor="middle">package mode: servers drift apart</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="260" y="110" width="200" height="70" rx="3"/><text class="vz-label" x="360" y="141.5" text-anchor="middle">image v2</text><text class="vz-sub" x="360" y="159.5" text-anchor="middle">built once, tested</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="540" y="40" width="150" height="55" rx="3"/><text class="vz-label" x="615" y="72.5" text-anchor="middle">web1</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="540" y="118" width="150" height="55" rx="3"/><text class="vz-label" x="615" y="150.5" text-anchor="middle">web2</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="540" y="196" width="150" height="55" rx="3"/><text class="vz-label" x="615" y="228.5" text-anchor="middle">web3</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="460,130 537,70" marker-end="url(#m161)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="460,145 537,145" marker-end="url(#m161)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="460,160 537,220" marker-end="url(#m161)"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="150" y="145" text-anchor="middle">image mode</text></g>
</svg>
<ol class="mld-captions">
<li>العادي: كل سيرفر بـ <code>dnf</code> لوحده. بعد سنة، مفيش اتنين زي بعض.</li>
<li>Image mode: image واحدة، كلهم بيـ boot منها. نفس فكرة Kubernetes، بس للنظام نفسه.</li>
</ol>
</div>

## 2. اعمل النظام

```dockerfile
# Containerfile
FROM registry.redhat.io/rhel10/rhel-bootc:10
RUN dnf install -y httpd firewalld && dnf clean all
COPY index.html /var/www/html/
RUN systemctl enable httpd
RUN bootc container lint
```

```bash
podman login registry.redhat.io
podman build -t registry.example.com/os/web:2 .
podman push registry.example.com/os/web:2
```

`enable` مش `start`: ده build، مفيش systemd شغال.

لحد السيرفر أول مرة: **bootc-image-builder** يحوّلها qcow2 أو ISO أو AMI، أو Kickstart فيه `ostreecontainer --url=...`.

## 3. على السيرفر

<div class="mld-term" data-title="day two" data-prompt="[root@web1 ~]#">
<pre class="cmd">bootc status</pre>
<pre class="note">take the newest build of the same tag</pre>
<pre class="cmd">bootc upgrade --check</pre>
<pre class="cmd">bootc upgrade</pre>
<pre class="cmd">systemctl reboot</pre>
<pre class="note">move to another image</pre>
<pre class="cmd">bootc switch registry.example.com/os/web:3</pre>
<pre class="cmd">systemctl reboot</pre>
<pre class="note">version 3 is bad</pre>
<pre class="cmd">bootc rollback</pre>
<pre class="cmd">systemctl reboot</pre>
</div>

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 230" role="img" aria-label="Updates are staged, then booted">
<marker id="m162" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-only="1"><rect class="vz-box vz-app" x="40" y="70" width="180" height="60" rx="3"/><text class="vz-label" x="130" y="96.5" text-anchor="middle">booted</text><text class="vz-sub" x="130" y="114.5" text-anchor="middle">v2</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="40" y="70" width="180" height="60" rx="3"/><text class="vz-label" x="130" y="96.5" text-anchor="middle">booted</text><text class="vz-sub" x="130" y="114.5" text-anchor="middle">v2</text></g>
<g data-only="2"><rect class="vz-box vz-shell" x="270" y="70" width="180" height="60" rx="3"/><text class="vz-label" x="360" y="96.5" text-anchor="middle">staged</text><text class="vz-sub" x="360" y="114.5" text-anchor="middle">v3 waits</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="180" text-anchor="middle">nothing changed yet: it is still running v2</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="40" y="70" width="180" height="60" rx="3"/><text class="vz-label" x="130" y="96.5" text-anchor="middle">booted</text><text class="vz-sub" x="130" y="114.5" text-anchor="middle">v3</text></g>
<g data-only="3"><rect class="vz-box vz-hw" x="500" y="70" width="180" height="60" rx="3"/><text class="vz-label" x="590" y="96.5" text-anchor="middle">rollback</text><text class="vz-sub" x="590" y="114.5" text-anchor="middle">v2, still on disk</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="180" text-anchor="middle">after the reboot</text></g>
<g data-only="4"><rect class="vz-box vz-app" x="40" y="70" width="180" height="60" rx="3"/><text class="vz-label" x="130" y="96.5" text-anchor="middle">booted</text><text class="vz-sub" x="130" y="114.5" text-anchor="middle">v2</text></g>
<g data-only="4"><rect class="vz-box vz-hw" x="500" y="70" width="180" height="60" rx="3"/><text class="vz-label" x="590" y="96.5" text-anchor="middle">rollback</text><text class="vz-sub" x="590" y="114.5" text-anchor="middle">v3</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="180" text-anchor="middle">bootc rollback + reboot</text></g>
</svg>
<ol class="mld-captions">
<li>شغال على v2.</li>
<li><code>upgrade</code> بينزّل v3 ويجهّزها. النظام <b>زي ما هو</b>.</li>
<li>reboot: بقى v3، و v2 موجودة.</li>
<li>rollback و reboot: رجعت في دقيقة.</li>
</ol>
</div>

| | بيحصله إيه مع التحديث |
|---|---|
| `/usr` | بيتبدّل كله. قراية بس |
| `/etc` | تعديلاتك بتفضل |
| `/var` (وفيها `/home` و `/root`) | مابيتلمسش |

<div class="mld-quiz" data-answer="1">
<p class="q">محتاج <code>tcpdump</code> على كل السيرفرات دي.</p>
<button><code>dnf install</code> على كل واحد</button>
<button>سطر في الـ Containerfile و build جديد</button>
<button>تنسخ الـ binary</button>
<p class="why">الـ <code>/usr</code> قراية بس. للتجربة المؤقتة بس: <code>bootc usr-overlay</code>، وبيروح مع الـ reboot.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">عملت rollback. الـ database في <code>/var/lib/mysql</code> رجعت لقديمها؟</p>
<button>أيوه</button>
<button>لأ</button>
<p class="why">الـ rollback للنظام مش للداتا. الـ backup لسه مهم.</p>
</div>

## 4. أستخدمه امتى؟

- **أيوه**: أسطول سيرفرات زي بعض، edge، و CI/CD للنظام نفسه.
- **لأ**: سيرفر واحد بيتعدل كل يوم، أو برامج لازم تتسطب وهو شغال.

## Exercises

??? question "1. اعمل v2 فيها صفحة جديدة، وانقل السيرفر ليها، وارجع."
    عدّل `index.html` ← build بـ tag جديد ← push ← `bootc switch` ← reboot ← `curl` ← `bootc rollback` ← reboot. وحط الـ web content في الـ image تحت `/usr/share/www` مثلاً، لأن اللي في `/var` بيتحط **أول مرة بس**.

??? question "2. الـ v3 اتـ build ونزلت على 50 سيرفر وطلعت غلط."
    جرّب على واحد الأول (tag `:canary`)، وبعدين حرّك الـ tag اللي الباقي ماشي عليه. زي أي deployment.

## Quick recap

- [x] Containerfile ← نظام كامل.
- [x] `upgrade` · `switch` · `rollback` + reboot.
- [x] `/usr` ثابت، `/etc` و `/var` بيفضلوا.

## Resources

- [Red Hat: image mode for RHEL 10](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html-single/using_image_mode_for_rhel_to_build_deploy_and_manage_operating_systems/) · [bootc](https://bootc-dev.github.io/bootc/) · [Red Hat Developer: build, deploy, manage](https://developers.redhat.com/articles/2025/03/12/how-build-deploy-and-manage-image-mode-rhel)

Previous: [15 · Quadlet](15-quadlet.md) · Next: [17 · Exam labs](17-exam-labs.md)
