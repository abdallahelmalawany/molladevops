---
tags:
  - Linux
  - RHCSA
  - RH124
  - Security
---

# Configuring & Securing SSH

<span class="exam-tag">Lesson 10 · RH124</span>

!!! abstract "الدرس ده في 30 ثانية"
    - SSH بيشفّر كل حاجة بينك وبين السيرفر (port **22**).
    - أول اتصال: بتتأكد من **fingerprint** السيرفر، وبيتحفظ في `known_hosts`.
    - **SSH keys** أأمن وأسهل من الـ password: الـ **private** key يفضل عندك، والـ **public** يروح السيرفر.
    - `ssh-keygen` بعدين `ssh-copy-id user@host`.
    - Hardening: اقفل login الـ root والـ passwords — **بعد** ما تتأكد إن الـ key شغال.

## 1. الـ key-based login بيشتغل إزاي؟

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 300" role="img" aria-label="SSH key authentication handshake">
  <defs><marker id="l10a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="vz-head"/></marker></defs>
  <g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="20" width="190" height="260" rx="14"/><text class="vz-label" x="115" y="48" text-anchor="middle">Your laptop</text><rect class="vz-chip" x="40" y="64" width="150" height="26" rx="6"/><text class="vz-chip-text vz-mono" x="115" y="81" text-anchor="middle">private key (secret)</text>
    <rect class="vz-box vz-app" x="510" y="20" width="190" height="260" rx="14"/><text class="vz-label" x="605" y="48" text-anchor="middle">Server</text><rect class="vz-box" x="516" y="64" width="178" height="26" rx="6"/><text class="vz-sub vz-mono" x="605" y="81" text-anchor="middle">authorized_keys (public)</text></g>
  <g data-step="2" class="keep"><path class="vz-arrow vz-dash" d="M210,120 L506,120" marker-end="url(#l10a)"/><text class="vz-sub" x="358" y="112" text-anchor="middle">1  hello, let's encrypt this session</text></g>
  <g data-step="3" class="keep"><path class="vz-arrow vz-dash" d="M510,160 L214,160" marker-end="url(#l10a)"/><text class="vz-sub" x="358" y="152" text-anchor="middle">2  my host key — do you know me?</text></g>
  <g data-step="4" class="keep"><path class="vz-arrow-accent vz-dash" d="M210,200 L506,200" marker-end="url(#l10a)"/><text class="vz-sub" x="358" y="192" text-anchor="middle">3  signature made with my private key</text></g>
  <g data-step="5" class="keep"><path class="vz-arrow vz-dash" d="M510,245 L214,245" marker-end="url(#l10a)"/><text class="vz-sub" x="358" y="237" text-anchor="middle">4  signature matches your public key → welcome</text></g>
</svg>
<ol class="mld-captions">
<li>عندك key pair: الـ <b>private</b> على جهازك ومابيخرجش منه أبداً، والـ <b>public</b> متحط على السيرفر في <code>~/.ssh/authorized_keys</code>.</li>
<li>الجهازين بيتفقوا على مفتاح تشفير للـ session. من هنا كل حاجة encrypted.</li>
<li>السيرفر بيبعت الـ <b>host key</b> بتاعه، وجهازك بيقارنه بـ <code>known_hosts</code> علشان يتأكد إنه مش سيرفر مزيف.</li>
<li>جهازك بيعمل <b>توقيع</b> بالـ private key. لاحظ: اللي اتبعت التوقيع مش المفتاح.</li>
<li>السيرفر بيتأكد من التوقيع بالـ public key، ويدخلك. <b>مفيش password اتبعت خالص.</b></li>
</ol>
</div>

> **تشبيه:** الـ public key زي **قفل** بتوزعه على أي باب، والـ private key هو **المفتاح** الوحيد اللي بيفتحه.

## 2. اعمل الـ keys

<div class="mld-term" data-title="set up key login" data-prompt="[student@workstation ~]$">
<pre class="cmd">ssh-keygen -t ed25519 -C "student@workstation"</pre>
<pre class="out">Generating public/private ed25519 key pair.
Enter file in which to save the key (/home/student/.ssh/id_ed25519):
Enter passphrase (empty for no passphrase):
Enter same passphrase again:
Your identification has been saved in /home/student/.ssh/id_ed25519
Your public key has been saved in /home/student/.ssh/id_ed25519.pub</pre>
<pre class="cmd">ssh-copy-id student@servera</pre>
<pre class="out">student@servera's password:
Number of key(s) added: 1</pre>
<pre class="note">last time you need that password</pre>
<pre class="cmd">ssh student@servera hostname</pre>
<pre class="out">servera.lab.example.com</pre>
</div>

| File | فين | Permissions |
|---|---|---|
| `~/.ssh/` | الجهازين | `700` |
| `id_ed25519` | جهازك — **سري** | `600` |
| `id_ed25519.pub` | جهازك — وزعه براحتك | `644` |
| `authorized_keys` | السيرفر | `600` |
| `known_hosts` | جهازك | بصمات السيرفرات |

**حط passphrase** على الـ key: لو اللابتوب اتسرق، الـ key لوحده مش هينفع. وعلشان ماتكتبهاش كل مرة:

```bash
eval "$(ssh-agent)"        # already running in a desktop session
ssh-add                    # type the passphrase once
```

### اختصر حياتك بـ `~/.ssh/config`

```text title="~/.ssh/config"
Host web1
    HostName 172.25.250.10
    User student
    IdentityFile ~/.ssh/id_ed25519

Host db1
    HostName 10.0.0.20
    User admin
    ProxyJump web1
```

بعدها `ssh web1` كفاية، و `ssh db1` بيعدّي من web1 أوتوماتيك (jump host / bastion).

## 3. "REMOTE HOST IDENTIFICATION HAS CHANGED!"

معناها إن الـ host key اختلف عن المتسجل. الاحتمالات:

1. السيرفر **اتسطب من جديد** (الأغلب). اتأكد من صاحبه، وبعدين: `ssh-keygen -R servera`.
2. حد واقف في النص (**man-in-the-middle**). ماتكملش.

السيرفر نفسه تقدر تجيب بصمته من الـ console: `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`.

## 4. Hardening للـ server

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 200" role="img" aria-label="Safe order for hardening SSH">
  <defs><marker id="l10b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="vz-head"/></marker></defs>
  <g data-step="1" class="keep"><rect class="vz-box vz-app" x="15" y="60" width="125" height="70" rx="12"/><text class="vz-label" x="77" y="90" text-anchor="middle">1 key works</text><text class="vz-sub" x="77" y="110" text-anchor="middle">tested</text></g>
  <g data-step="2" class="keep"><path class="vz-arrow" d="M140,95 L156,95" marker-end="url(#l10b)"/><rect class="vz-box vz-shell" x="160" y="60" width="125" height="70" rx="12"/><text class="vz-label" x="222" y="90" text-anchor="middle">2 edit</text><text class="vz-sub vz-mono" x="222" y="110" text-anchor="middle">sshd_config.d</text></g>
  <g data-step="3" class="keep"><path class="vz-arrow" d="M285,95 L301,95" marker-end="url(#l10b)"/><rect class="vz-box vz-shell" x="305" y="60" width="125" height="70" rx="12"/><text class="vz-label" x="367" y="90" text-anchor="middle">3 check</text><text class="vz-sub vz-mono" x="367" y="110" text-anchor="middle">sshd -t</text></g>
  <g data-step="4" class="keep"><path class="vz-arrow" d="M430,95 L446,95" marker-end="url(#l10b)"/><rect class="vz-box vz-shell" x="450" y="60" width="115" height="70" rx="12"/><text class="vz-label" x="507" y="90" text-anchor="middle">4 reload</text><text class="vz-sub vz-mono" x="507" y="110" text-anchor="middle">systemctl</text></g>
  <g data-step="5" class="keep"><path class="vz-arrow" d="M565,95 L581,95" marker-end="url(#l10b)"/><rect class="vz-box vz-kernel" x="585" y="60" width="122" height="70" rx="12"/><text class="vz-label" x="646" y="90" text-anchor="middle">5 new login</text><text class="vz-sub" x="646" y="110" text-anchor="middle">keep old one open</text></g>
</svg>
<ol class="mld-captions">
<li>اتأكد إن الـ login بالـ <b>key</b> شغال، والـ user ده معاه <b>sudo</b>. من غير كده هتقفل على نفسك برة.</li>
<li>اكتب الإعدادات في ملف جديد جوه <code>/etc/ssh/sshd_config.d/</code>.</li>
<li><code>sudo sshd -t</code> بيراجع الـ syntax. مفيش output = تمام.</li>
<li><code>sudo systemctl reload sshd</code> — الاتصالات المفتوحة مش بتتقطع.</li>
<li>من <b>شباك تاني</b> جرّب تدخل. ماتقفلش القديم غير لما الجديد يشتغل — ده حبل النجاة.</li>
</ol>
</div>

```text title="/etc/ssh/sshd_config.d/00-hardening.conf"
PermitRootLogin no
PasswordAuthentication no
AllowUsers student ali
```

| Directive | القيم |
|---|---|
| `PermitRootLogin` | `no` (الأأمن) · `prohibit-password` (root بالـ key بس) · `yes` |
| `PasswordAuthentication` | `no` = keys بس |
| `AllowUsers` / `AllowGroups` | مين مسموح له أصلاً |

!!! warning "ليه الاسم بدأ بـ `00-`؟"
    في `sshd_config` **أول قيمة بتتقري هي اللي بتكسب**، والملفات بتتقري بالترتيب الأبجدي. على RHEL 9 ممكن تلاقي ملف `01-permitrootlogin.conf` معمول من الـ installer وبيسمح للـ root. شوف القيمة الفعلية بـ `sudo sshd -T | grep -i permitrootlogin`.

لو غيرت الـ port، لازم كمان الـ firewall والـ SELinux:

```bash
sudo semanage port -a -t ssh_port_t -p tcp 2222
sudo firewall-cmd --permanent --add-port=2222/tcp && sudo firewall-cmd --reload
```

## 5. الـ key مش شغال؟

1. من جهازك: `ssh -v user@host` — بيقولك جرّب أنهي keys.
2. Permissions على السيرفر: `~/.ssh` = 700، و `authorized_keys` = 600، والـ home **مش** writable لحد تاني.
3. الـ owner صح؟ (أشهر سبب: عملت الملف وإنت root.)
4. SELinux: `restorecon -Rv ~/.ssh`.
5. على السيرفر: `sudo journalctl -u sshd -e`.

## Exercises

**Hands-on:** اعمل login بالـ key من `workstation` لـ `servera`، وبعدين اقفل login الـ root والـ passwords.

??? success "Solution"

    ```bash
    # on workstation
    ssh-keygen -t ed25519
    ssh-copy-id student@servera
    ssh student@servera            # works without the account password

    # on servera (keep this session open)
    printf 'PermitRootLogin no\nPasswordAuthentication no\n' | sudo tee /etc/ssh/sshd_config.d/00-hardening.conf
    sudo sshd -t && sudo systemctl reload sshd
    sudo sshd -T | grep -Ei 'permitrootlogin|passwordauthentication'

    # from a second terminal on workstation
    ssh student@servera                                   # still works
    ssh -o PubkeyAuthentication=no student@servera        # Permission denied (publickey…)
    ```

<div class="mld-quiz" data-answer="0">
<p class="q">زميلك عايز يدخل على السيرفر بالـ key بتاعه. تطلب منه يبعتلك إيه؟</p>
<button>محتوى <code>id_ed25519.pub</code></button>
<button>محتوى <code>id_ed25519</code></button>
<button>الـ passphrase بتاعته</button>
<p class="why">الـ <b>.pub</b> بس. لو حد بعتلك الـ private key، الـ key ده اتحرق ولازم يعمل واحد جديد.</p>
</div>

## Quick recap

- [x] `known_hosts` = بصمة السيرفر عندك؛ `authorized_keys` = الـ public keys المسموح لها على السيرفر.
- [x] `ssh-keygen -t ed25519` ← `ssh-copy-id` ← جرّب.
- [x] 700 للفولدر و 600 للـ private key والـ authorized_keys.
- [x] `~/.ssh/config` للأسماء المختصرة و `ProxyJump`.
- [x] Hardening في `sshd_config.d/` ← `sshd -t` ← `reload` ← جرّب من شباك تاني.

## Resources

- `man 1 ssh` · `man 5 ssh_config` · `man 5 sshd_config`
- [OpenSSH manual pages](https://www.openssh.com/manual.html)

Previous: [09 · Services](09-services.md) · Next: [11 · Logs & time](11-logs.md)
