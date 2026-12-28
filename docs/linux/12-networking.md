---
tags:
  - Linux
  - RHCSA
  - RH124
  - Networking
---

# Managing Networking

<span class="exam-tag">Lesson 12 · RH124</span>

!!! abstract "الدرس ده في 30 ثانية"
    - أي جهاز محتاج 4 حاجات: **IP address**، **prefix (netmask)**، **gateway**، **DNS**.
    - `ip addr` و `ip route` و `ss -tln` بيعرضوا الحالة **دلوقتي**.
    - `nmcli` (أوامر) و `nmtui` (menus) بيعدّلوا الإعدادات **الدائمة** (NetworkManager).
    - فرّق بين الـ **device** (الكارت) والـ **connection** (الـ profile بتاع الإعدادات).
    - مشكلة network؟ امشي من تحت لفوق: link ← IP ← gateway ← DNS ← port.

## 1. رحلة الـ packet

كتبت `curl https://www.redhat.com`. حصل إيه؟

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 270" role="img" aria-label="Packet journey: DNS lookup, routing via gateway, and reply">
  <defs><marker id="l12a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="vz-head"/></marker></defs>
  <g data-step="1" class="keep"><rect class="vz-box vz-shell" x="15" y="100" width="180" height="96" rx="12"/><text class="vz-label" x="105" y="124" text-anchor="middle">servera</text><text class="vz-sub vz-mono" x="105" y="144" text-anchor="middle">172.25.250.10/24</text><text class="vz-sub vz-mono" x="105" y="162" text-anchor="middle">gw 172.25.250.254</text><text class="vz-sub vz-mono" x="105" y="180" text-anchor="middle">dns 172.25.250.220</text></g>
  <g data-step="2" class="keep"><rect class="vz-box vz-app" x="280" y="15" width="170" height="54" rx="12"/><text class="vz-label" x="365" y="38" text-anchor="middle">DNS server</text><text class="vz-sub vz-mono" x="365" y="57" text-anchor="middle">172.25.250.220</text></g>
  <g data-only="2"><path class="vz-arrow-accent vz-dash" d="M195,120 L290,72" marker-end="url(#l12a)"/><circle r="7" class="vz-packet"><animateMotion dur="1.4s" begin="indefinite" fill="freeze" path="M195,120 L290,72"/></circle><text class="vz-sub" x="470" y="38" style="font-size:13px">www.redhat.com = ?</text></g>
  <g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="290" y="120" width="150" height="56" rx="12"/><text class="vz-label" x="365" y="144" text-anchor="middle">Gateway</text><text class="vz-sub vz-mono" x="365" y="163" text-anchor="middle">172.25.250.254</text></g>
  <g data-only="3"><path class="vz-arrow-accent vz-dash" d="M195,148 L286,148" marker-end="url(#l12a)"/><circle r="7" class="vz-packet"><animateMotion dur="1.4s" begin="indefinite" fill="freeze" path="M195,148 L286,148"/></circle></g>
  <g data-step="4" class="keep"><path class="vz-arrow vz-dash" d="M440,148 L536,148" marker-end="url(#l12a)"/><rect class="vz-box vz-app" x="540" y="112" width="165" height="72" rx="12"/><text class="vz-label" x="622" y="140" text-anchor="middle">www.redhat.com</text><text class="vz-sub vz-mono" x="622" y="162" text-anchor="middle">TCP port 443</text></g>
  <g data-only="4"><circle r="7" class="vz-packet"><animateMotion dur="1.4s" begin="indefinite" fill="freeze" path="M440,148 L536,148"/></circle></g>
  <g data-only="5"><path class="vz-arrow-accent vz-dash" d="M622,184 C600,250 160,250 110,200" marker-end="url(#l12a)"/><circle r="7" class="vz-packet"><animateMotion dur="2s" begin="indefinite" fill="freeze" path="M622,184 C600,250 160,250 110,200"/></circle><text class="vz-sub" x="365" y="262" text-anchor="middle" style="font-size:13px">HTTP 200 OK</text></g>
</svg>
<ol class="mld-captions">
<li>السيرفر عنده IP، والـ <code>/24</code> بيقوله مين في نفس الشبكة، ومعاه عنوان الـ gateway والـ DNS.</li>
<li>الأول لازم يحوّل الاسم لـ IP: بيسأل الـ <b>DNS server</b> (بعد ما يبص في <code>/etc/hosts</code>).</li>
<li>الـ IP ده برة الشبكة بتاعته، فبيبعت الـ packet للـ <b>default gateway</b> (الـ router).</li>
<li>الـ router بيوصله من router لـ router لحد السيرفر البعيد، على <b>port 443</b>.</li>
<li>والرد بيرجع. لو أي خطوة وقعت، النتيجة "الموقع مش شغال" — علشان كده بنختبر خطوة خطوة.</li>
</ol>
</div>

### الـ prefix: مين جنبي ومين برة؟

`172.25.250.10/24` معناها أول **24 bit** (`172.25.250`) اسم الشبكة، والباقي رقم الجهاز:

| Prefix | Netmask | عدد الأجهزة |
|---|---|---|
| `/24` | 255.255.255.0 | 254 |
| `/25` | 255.255.255.128 | 126 |
| `/16` | 255.255.0.0 | 65,534 |
| `/30` | 255.255.255.252 | 2 |

IPv6 مثال: `fde2:6494:1e09:2::10/64`. و `::1` = `127.0.0.1` (إنت نفسك)، و `fe80::` = link-local.

## 2. شوف الحالة دلوقتي

<div class="mld-term" data-title="network status">
<pre class="cmd">ip -br addr</pre>
<pre class="out">lo      UNKNOWN  127.0.0.1/8 ::1/128
enp1s0  UP       172.25.250.10/24 fe80::9f3a:7c11:52b0:aa01/64</pre>
<pre class="cmd">ip route</pre>
<pre class="out">default via 172.25.250.254 dev enp1s0 proto static metric 100
172.25.250.0/24 dev enp1s0 proto kernel scope link src 172.25.250.10 metric 100</pre>
<pre class="cmd">ss -tln</pre>
<pre class="out">State   Recv-Q  Send-Q  Local Address:Port  Peer Address:Port
LISTEN  0       128           0.0.0.0:22         0.0.0.0:*
LISTEN  0       511                 *:80               *:*</pre>
<pre class="note">-t TCP · -u UDP · -l listening · -n numbers · -p process (needs root)</pre>
</div>

| القديم | الجديد |
|---|---|
| `ifconfig` | `ip addr` |
| `route -n` | `ip route` |
| `netstat -tlnp` | `ss -tlnp` |

!!! note "اسم الكارت"
    `enp1s0` مش عشوائي: `en` ethernet، `p1` = PCI bus 1، `s0` = slot 0. علشان الاسم يفضل ثابت بعد كل reboot.

## 3. `nmcli`: عدّل الإعدادات

**Device** = الكارت الحقيقي. **Connection** = profile فيه الإعدادات. ممكن يكون للكارت الواحد كذا profile، وواحد بس active.

<div class="mld-term" data-title="static IP with nmcli" data-prompt="[root@servera ~]#">
<pre class="cmd">nmcli con show</pre>
<pre class="out">NAME                UUID                                  TYPE      DEVICE
Wired connection 1  7c0f6a02-31dd-3e1b-9d8c-5d3f4b2f6a10  ethernet  enp1s0</pre>
<pre class="cmd">nmcli con add con-name static type ethernet ifname enp1s0 ipv4.method manual ipv4.addresses 172.25.250.10/24 ipv4.gateway 172.25.250.254 ipv4.dns 172.25.250.220</pre>
<pre class="out">Connection 'static' (5b0a1c9e-2f0d-4c55-8c1e-0e6a7d3f9b21) successfully added.</pre>
<pre class="cmd">nmcli con up static</pre>
<pre class="out">Connection successfully activated</pre>
<pre class="cmd">nmcli con mod static +ipv4.dns 8.8.8.8</pre>
<pre class="note">+ adds a value, - removes one, without a sign it replaces</pre>
<pre class="cmd">nmcli con up static</pre>
</div>

| Command | بيعمل إيه |
|---|---|
| `nmcli dev status` | الكروت وحالتها |
| `nmcli con show` / `show static` | الـ profiles / كل تفاصيل واحد |
| `nmcli con mod NAME …` | عدّل الـ profile (**محفوظ** بس لسه مش متطبق) |
| `nmcli con up NAME` | **طبّق** |
| `nmcli con mod NAME connection.autoconnect yes` | مع الـ boot |
| `nmcli con reload` | بعد ما تعدّل الملف بإيدك |

!!! danger "أشهر غلطتين"
    1. غيرت الـ IP ونسيت **`ipv4.method manual`** — هيفضل ياخد من الـ DHCP كمان.
    2. عملت `mod` ونسيت **`con up`**.

    ولو شغال على سيرفر بعيد: `con up` بـ IP غلط = قفلت على نفسك. خليك جاهز بالـ console.

الملفات: على RHEL 9 و 10 في `/etc/NetworkManager/system-connections/*.nmconnection`. على RHEL 8 القديم في `/etc/sysconfig/network-scripts/ifcfg-*`.

## 4. `nmtui`: نفس الشغل بـ menus

مش فاكر أسماء الـ options بتاعة `nmcli`؟ `nmtui` بيوريك الخانات وإنت تملاها. شغال من الـ terminal ومن SSH، ومش محتاج GUI. ومسموح في الامتحان.

```bash
sudo dnf install -y NetworkManager-tui      # if the command is missing
sudo nmtui                                  # the main menu
sudo nmtui edit lab                         # or go straight to one profile
```

القايمة: **Edit a connection** (الـ profiles) · **Activate a connection** (شغّل واقفل) · **Set system hostname**.

IP ثابت في 4 خطوات:

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 330" role="img" aria-label="Filling in the nmtui edit screen">
<g><rect class="vz-box" x="20" y="15" width="680" height="300" rx="3"/>
<text class="vz-label vz-mono" x="360" y="42" text-anchor="middle">Edit Connection</text>
<text class="vz-label vz-mono" x="200" y="78" text-anchor="end">Profile name</text><text class="vz-label vz-mono" x="220" y="78">lab</text>
<text class="vz-label vz-mono" x="200" y="104" text-anchor="end">Device</text><text class="vz-label vz-mono" x="220" y="104">enp1s0</text>
<text class="vz-label vz-mono" x="40" y="142">IPv4 CONFIGURATION</text>
<text class="vz-label vz-mono" x="60" y="284">Automatically connect</text></g>
<g data-only="1"><text class="vz-label vz-mono" x="220" y="142">&lt;Automatic&gt;</text><text class="vz-label vz-mono" x="620" y="142">&lt;Show&gt;</text><text class="vz-label vz-mono" x="30" y="284">[ ]</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="215" y="124" width="92" height="26" rx="3"/><text class="vz-label vz-mono" x="222" y="142">&lt;Manual&gt;</text><text class="vz-label vz-mono" x="620" y="142">&lt;Hide&gt;</text></g>
<g data-only="2"><text class="vz-label vz-mono" x="30" y="284">[ ]</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="215" y="158" width="200" height="26" rx="3"/><text class="vz-label vz-mono" x="200" y="176" text-anchor="end">Addresses</text><text class="vz-label vz-mono" x="222" y="176">172.25.250.111/24</text>
<rect class="vz-box vz-app" x="215" y="188" width="200" height="26" rx="3"/><text class="vz-label vz-mono" x="200" y="206" text-anchor="end">Gateway</text><text class="vz-label vz-mono" x="222" y="206">172.25.250.254</text>
<rect class="vz-box vz-app" x="215" y="218" width="200" height="26" rx="3"/><text class="vz-label vz-mono" x="200" y="236" text-anchor="end">DNS servers</text><text class="vz-label vz-mono" x="222" y="236">172.25.250.220</text>
<text class="vz-label" style="fill:var(--vz-accent)" x="435" y="176">do not forget the /24</text></g>
<g data-only="3"><text class="vz-label vz-mono" x="30" y="284">[ ]</text></g>
<g data-step="4" class="keep"><text class="vz-label vz-mono" x="30" y="284">[X]</text><rect class="vz-box vz-shell" x="612" y="266" width="60" height="28" rx="3"/><text class="vz-label vz-mono" x="642" y="285" text-anchor="middle">&lt;OK&gt;</text></g>
</svg>
<ol class="mld-captions">
<li><b>Edit a connection</b> ← اختار الـ profile. الـ IPv4 لسه <code>Automatic</code>، يعني DHCP.</li>
<li>على <code>Automatic</code> اضغط Enter واختار <b>Manual</b>. وبعدين <b>Show</b> علشان الخانات تظهر.</li>
<li>املا الـ address <b>ومعاه الـ prefix</b>، والـ gateway والـ DNS. (<code>Add...</code> بيزوّد سطر.)</li>
<li>علّم على <b>Automatically connect</b> بـ Space، و <b>OK</b>. كده اتحفظ، <b>بس لسه ماتطبقش</b>.</li>
</ol>
</div>

التنقل: الأسهم أو `Tab` · `Enter` يفتح ويختار · `Space` يعلّم · `Esc` يرجع.

<div class="mld-term" data-title="after saving in nmtui" data-prompt="[root@servera ~]#">
<pre class="cmd">nmcli con up lab</pre>
<pre class="note">nmtui saved the profile, this applies it</pre>
<pre class="cmd">nmcli -f ipv4.method,ipv4.addresses,ipv4.gateway,ipv4.dns con show lab</pre>
<pre class="out">ipv4.method:                            manual
ipv4.addresses:                         172.25.250.111/24
ipv4.gateway:                           172.25.250.254
ipv4.dns:                               172.25.250.220</pre>
</div>

أو من `nmtui` نفسه: **Activate a connection** ← `Deactivate` ثم `Activate`. (على SSH استخدم `nmcli con up`: الـ Deactivate هيقطع عليك.)

<div class="mld-quiz" data-answer="1">
<p class="q">غيّرت الـ IP في <code>nmtui</code> وعملت OK، و <code>ip addr</code> لسه القديم. ليه؟</p>
<button>nmtui مابيحفظش</button>
<button>اتحفظ في الـ profile بس. محتاج <code>nmcli con up</code></button>
<button>لازم reboot</button>
<p class="why">نفس قاعدة <code>nmcli con mod</code>: حفظ ثم تطبيق. الاتنين بيعدّلوا نفس الملف في <code>system-connections</code>.</p>
</div>

| | `nmcli` | `nmtui` |
|---|---|---|
| سريع وتكتبه في script | أيوه | لأ |
| مش فاكر الـ options | `man nmcli-examples` | قدامك كلها |

## 5. Hostname والأسماء

```bash
sudo hostnamectl set-hostname servera.lab.example.com   # permanent → /etc/hostname
cat /etc/resolv.conf                                    # DNS servers in use (written by NetworkManager)
getent hosts servera                                    # resolves like programs do: /etc/hosts then DNS
dig www.redhat.com                                      # asks DNS directly (package: bind-utils)
```

- `/etc/hosts` بيتشاف **قبل** الـ DNS (الترتيب في `/etc/nsswitch.conf`).
- ماتعدلش `/etc/resolv.conf` بإيدك — NetworkManager هيمسح تعديلك. استخدم `nmcli … ipv4.dns`.

## 6. "النت مش شغال": امشي من تحت لفوق

<div class="mld-stepper" data-interval="2600">
<svg viewBox="0 0 720 270" role="img" aria-label="Network troubleshooting ladder">
  <g data-step="1" class="keep"><rect class="vz-box vz-hw" x="60" y="220" width="600" height="40" rx="8"/><text class="vz-label" x="80" y="245">1  Link up?</text><text class="vz-sub vz-mono" x="640" y="245" text-anchor="end" style="font-size:14px">ip -br link</text></g>
  <g data-step="2" class="keep"><rect class="vz-box vz-shell" x="60" y="172" width="600" height="40" rx="8"/><text class="vz-label" x="80" y="197">2  Right IP and prefix?</text><text class="vz-sub vz-mono" x="640" y="197" text-anchor="end" style="font-size:14px">ip -br addr</text></g>
  <g data-step="3" class="keep"><rect class="vz-box vz-shell" x="60" y="124" width="600" height="40" rx="8"/><text class="vz-label" x="80" y="149">3  Gateway reachable?</text><text class="vz-sub vz-mono" x="640" y="149" text-anchor="end" style="font-size:14px">ip route; ping -c3 GATEWAY</text></g>
  <g data-step="4" class="keep"><rect class="vz-box vz-shell" x="60" y="76" width="600" height="40" rx="8"/><text class="vz-label" x="80" y="101">4  Names resolve?</text><text class="vz-sub vz-mono" x="640" y="101" text-anchor="end" style="font-size:14px">getent hosts NAME; dig NAME</text></g>
  <g data-step="5" class="keep"><rect class="vz-box vz-app" x="60" y="28" width="600" height="40" rx="8"/><text class="vz-label" x="80" y="53">5  Port open?</text><text class="vz-sub vz-mono" x="640" y="53" text-anchor="end" style="font-size:14px">ss -tlnp; curl -v; firewall-cmd --list-all</text></g>
</svg>
<ol class="mld-captions">
<li>الكابل / الكارت <b>UP</b>؟ لو <code>DOWN</code> أو <code>NO-CARRIER</code> مفيش داعي تكمل فوق.</li>
<li>واخد الـ <b>IP</b> الصح والـ prefix الصح؟ <code>169.254.x.x</code> معناها الـ DHCP ماردش.</li>
<li>فيه default route؟ والـ <b>gateway</b> بيرد على الـ ping؟</li>
<li>ping لـ IP شغال بس الاسم لأ؟ المشكلة <b>DNS</b>.</li>
<li>كله تمام؟ الـ <b>service</b> شغالة وبتسمع على الـ port؟ والـ firewall فاتحه؟</li>
</ol>
</div>

و `tracepath HOST` (أو `traceroute`) بيوريك واقف عند أنهي router.

<div class="mld-quiz" data-answer="1">
<p class="q"><code>ping 8.8.8.8</code> شغال، و <code>ping google.com</code> بيقول "Name or service not known". المشكلة فين؟</p>
<button>الـ gateway</button>
<button>الـ DNS</button>
<button>الكارت</button>
<p class="why">الـ IP والـ routing شغالين. بص على <code>/etc/resolv.conf</code> و <code>nmcli con show NAME | grep dns</code>.</p>
</div>

## Exercises

**Hands-on (بشكل الـ RHCSA):** على servera: connection اسمه `lab` بـ IP `172.25.250.111/24`، gateway `172.25.250.254`، DNS `172.25.250.220`، يشتغل مع الـ boot. وزوّد IP تاني `10.0.1.1/24`، والـ hostname `web1.lab.example.com`.

??? success "Solution"

    ```bash
    sudo nmcli con add con-name lab type ethernet ifname enp1s0 \
      ipv4.method manual ipv4.addresses 172.25.250.111/24 \
      ipv4.gateway 172.25.250.254 ipv4.dns 172.25.250.220 \
      connection.autoconnect yes
    sudo nmcli con mod lab +ipv4.addresses 10.0.1.1/24
    sudo nmcli con mod "Wired connection 1" connection.autoconnect no
    sudo nmcli con up lab
    sudo hostnamectl set-hostname web1.lab.example.com

    ip -br addr; ip route; hostname      # verify — then reboot and verify again
    ```

## Quick recap

- [x] IP + prefix + gateway + DNS.
- [x] `ip addr` · `ip route` · `ss -tlnp` (الحالة دلوقتي).
- [x] `nmcli con add/mod/up` (دائم) — وماتنساش `ipv4.method manual` و `con up`.
- [x] `nmtui` لو نسيت الـ options، وبعده `nmcli con up`.
- [x] `hostnamectl set-hostname`، و `/etc/hosts` قبل الـ DNS.
- [x] troubleshooting من تحت لفوق.

## Resources

- `man 1 nmcli` · `man 1 nmtui` · `man 7 nmcli-examples` (**مليان أمثلة جاهزة**) · `man 8 ip` · `man 8 ss`
- [NetworkManager documentation](https://networkmanager.dev/docs/)

Previous: [11 · Logs](11-logs.md) · Next: [13 · Software packages](13-software.md)
