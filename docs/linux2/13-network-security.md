---
tags:
  - Linux
  - RHCSA
  - RH134
---

# Firewall & SELinux Ports

<span class="exam-tag">Playlist: Chapter 11</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **firewalld**: كل interface أو مصدر في **zone**، والـ zone ليها قواعد.
    - `--permanent` ثم `--reload`. من غيرهم يا مؤقت يا مش شغال لسه.
    - بورت غريب محتاج **3 حاجات**: الـ service تسمع عليه · SELinux يوافق · الـ firewall مفتوح.

## 1. الـ zone بتتحدد إزاي؟

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 280" role="img" aria-label="How firewalld picks a zone">
<marker id="m131" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="30" y="100" width="130" height="60" rx="3"/><text class="vz-label" x="95" y="126.5" text-anchor="middle">packet</text><text class="vz-sub" x="95" y="144.5" text-anchor="middle">from 192.0.2.7</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="220" y="100" width="170" height="60" rx="3"/><text class="vz-label" x="305" y="126.5" text-anchor="middle">source rule?</text><text class="vz-sub" x="305" y="144.5" text-anchor="middle">--add-source</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="160,130 217,130" marker-end="url(#m131)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="470" y="30" width="210" height="60" rx="3"/><text class="vz-label" x="575" y="56.5" text-anchor="middle">zone: internal</text><text class="vz-sub" x="575" y="74.5" text-anchor="middle">source matched</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="390,115 467,65" marker-end="url(#m131)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="470" y="120" width="210" height="60" rx="3"/><text class="vz-label" x="575" y="146.5" text-anchor="middle">zone of eth0</text><text class="vz-sub" x="575" y="164.5" text-anchor="middle">the interface</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="390,135 467,150" marker-end="url(#m131)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-hw" x="470" y="210" width="210" height="50" rx="3"/><text class="vz-label" x="575" y="240" text-anchor="middle">default zone: public</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="575,180 575,207" marker-end="url(#m131)"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="220" y="240" text-anchor="middle">first match wins</text></g>
</svg>
<ol class="mld-captions">
<li>packet وصل.</li>
<li>فيه قاعدة على <b>المصدر</b> بتاعه؟</li>
<li>أيوه: ياخد الـ zone دي.</li>
<li>لأ: الـ zone بتاعة الـ interface.</li>
<li>ومفيش؟ الـ default: <code>public</code>.</li>
</ol>
</div>

| Zone | |
|---|---|
| `public` | الافتراضي. SSH و DHCP client و cockpit بس |
| `trusted` | كله مسموح |
| `internal` · `home` · `work` | خدمات أكتر شوية |
| `dmz` | SSH بس |
| `block` · `drop` | رفض برد · رفض ساكت |

## 2. `firewall-cmd`

<div class="mld-term" data-title="open a service" data-prompt="[root@servera ~]#">
<pre class="cmd">firewall-cmd --get-active-zones</pre>
<pre class="out">public (default)
  interfaces: eth0</pre>
<pre class="cmd">firewall-cmd --permanent --add-service=https</pre>
<pre class="out">success</pre>
<pre class="cmd">firewall-cmd --permanent --add-port=8080/tcp</pre>
<pre class="out">success</pre>
<pre class="cmd">firewall-cmd --reload</pre>
<pre class="out">success</pre>
<pre class="cmd">firewall-cmd --list-all</pre>
<pre class="out">public (default, active)
  interfaces: eth0
  services: cockpit dhcpv6-client https ssh
  ports: 8080/tcp</pre>
</div>

| | |
|---|---|
| zone تانية | `--zone=internal` |
| مصدر | `--permanent --zone=internal --add-source=10.0.0.0/8` |
| شيل | `--remove-service=` · `--remove-port=` |
| خدمات معروفة | `--get-services` |
| جرّبت runtime وعجبك | `--runtime-to-permanent` |

<div class="mld-quiz" data-answer="1">
<p class="q"><code>firewall-cmd --permanent --add-service=http</code> قال success، والموقع لسه مقفول.</p>
<button>SELinux</button>
<button>ناقص <code>--reload</code></button>
<button>لازم reboot</button>
<p class="why"><code>--permanent</code> بيكتب في الملف بس. و <code>--reload</code> بيطبقه.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">عملت <code>--add-port=5000/tcp</code> من غير <code>--permanent</code>، وبعدها <code>--reload</code>.</p>
<button>بقى دايم</button>
<button>اتمسح</button>
<p class="why">الـ reload بيرجّع اللي مكتوب في الملفات.</p>
</div>

### Rich rules

لما محتاج "المصدر ده للخدمة دي بس":

```bash
firewall-cmd --permanent --add-rich-rule='rule family=ipv4 source address=192.0.2.0/24 service name=ssh accept'
firewall-cmd --permanent --remove-service=ssh
```

خد بالك من الترتيب: لو شلت `ssh` من غير ما القاعدة تكون صح، قفلت على نفسك. جرّب runtime الأول، ومعاه `--timeout=5m`.

تحته **nftables**. شغّل واحد بس: firewalld **أو** `nftables.service`.

## 3. SELinux والبورتات

<div class="mld-term" data-title="a service on a new port" data-prompt="[root@servera ~]#">
<pre class="cmd">systemctl restart httpd</pre>
<pre class="out">Job for httpd.service failed because the control process exited with error code.</pre>
<pre class="cmd">journalctl -u httpd -n 3</pre>
<pre class="out">(13)Permission denied: AH00072: make_sock: could not bind to address [::]:82</pre>
<pre class="cmd">semanage port -l | grep '^http_port_t'</pre>
<pre class="out">http_port_t    tcp    80, 81, 443, 488, 8008, 8009, 8443, 9000</pre>
<pre class="cmd">semanage port -a -t http_port_t -p tcp 82</pre>
<pre class="cmd">systemctl restart httpd</pre>
<pre class="cmd">semanage port -l -C</pre>
<pre class="out">http_port_t    tcp    82</pre>
</div>

`Permission denied` وإنت **root**؟ ده SELinux بيقول "البورت ده مش بتاعك".

| | |
|---|---|
| `-a` · `-m` · `-d` | زوّد · غيّر · امسح |
| `-l -C` | اللي إنت غيّرته بس |

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 230" role="img" aria-label="Three gates for a custom port">
<marker id="m132" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="40" y="80" width="180" height="60" rx="3"/><text class="vz-label" x="130" y="106.5" text-anchor="middle">1 listening</text><text class="vz-sub" x="130" y="124.5" text-anchor="middle">ss -tlnp</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="270" y="80" width="180" height="60" rx="3"/><text class="vz-label" x="360" y="106.5" text-anchor="middle">2 SELinux</text><text class="vz-sub" x="360" y="124.5" text-anchor="middle">semanage port</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="220,110 267,110" marker-end="url(#m132)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="500" y="80" width="180" height="60" rx="3"/><text class="vz-label" x="590" y="106.5" text-anchor="middle">3 firewall</text><text class="vz-sub" x="590" y="124.5" text-anchor="middle">firewall-cmd</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="450,110 497,110" marker-end="url(#m132)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="190" text-anchor="middle">local curl works, remote fails: gate 3</text></g>
</svg>
<ol class="mld-captions">
<li>الـ service فعلاً بتسمع؟ وعلى <code>0.0.0.0</code> مش <code>127.0.0.1</code>؟</li>
<li>لو مابتقومش أصلاً: SELinux غالباً.</li>
<li>شغالة محلي ومن بره لأ: الـ firewall.</li>
</ol>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q"><code>Connection refused</code> ولا <code>No route to host</code>: أنهي الـ firewall؟</p>
<button>الأول</button>
<button>التاني</button>
<p class="why">refused = وصل ومحدش بيسمع. <code>No route to host</code> من سيرفر بيرد على ping = firewalld رفض. و timeout = <code>drop</code> أو firewall في النص.</p>
</div>

## Exercises

SSH على بورت **22022** كمان جنب 22، بس لشبكة `172.25.250.0/24`، ودايم.

??? success "Solution"

    ```bash
    printf 'Port 22\nPort 22022\n' | sudo tee /etc/ssh/sshd_config.d/10-port.conf
    sudo semanage port -a -t ssh_port_t -p tcp 22022
    sudo sshd -t && sudo systemctl reload sshd
    sudo firewall-cmd --permanent --add-rich-rule='rule family=ipv4 source address=172.25.250.0/24 port port=22022 protocol=tcp accept'
    sudo firewall-cmd --reload
    ss -tlnp | grep sshd
    ssh -p 22022 ali@servera        # from another terminal, keep this session open
    ```

## Quick recap

- [x] source ← interface ← default.
- [x] `--permanent` + `--reload`.
- [x] `semanage port -a -t TYPE -p tcp N`.
- [x] listening ← SELinux ← firewall.

## Resources

- `man firewall-cmd` · `man firewalld.richlanguage` · [firewalld](https://firewalld.org/documentation/)

Previous: [12 · Boot](12-boot.md) · Next: [14 · Containers](14-podman.md)
