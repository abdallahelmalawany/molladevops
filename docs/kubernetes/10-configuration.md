---
tags:
  - Kubernetes
  - CKA
  - CKS
---

# ConfigMaps & Secrets

<span class="exam-tag">CKA</span><span class="exam-tag">CKS</span>

!!! abstract "الدرس ده في 30 ثانية"
    - نفس الـ image في كل بيئة، والـ config بيختلف: **ConfigMap** للعادي و **Secret** للحساس.
    - الـ Secret **base64 مش encryption**. أي حد معاه `get secrets` بيقراه.
    - كـ **volume**: بيتحدّث لوحده. كـ **env**: لازم restart.
    - encryption at rest = `EncryptionConfiguration`، وبعدها تعيد كتابة الـ Secrets القديمة.

## 1. ConfigMap ولا Secret؟

| | ConfigMap | Secret |
|---|---|---|
| لإيه | URLs و flags | passwords و tokens و TLS |
| في etcd | plain text | **base64، مش متشفر افتراضياً** |
| أقصى حجم | 1 MiB | 1 MiB |

<div class="mld-term" data-title="base64 مش سر" data-prompt="$">
<pre class="cmd">kubectl get secret db-creds -o yaml | grep DB_PASSWORD</pre>
<pre class="out">  DB_PASSWORD: UzNjdXIzUEBzcw==</pre>
<pre class="cmd">echo UzNjdXIzUEBzcw== | base64 -d</pre>
<pre class="out">S3cur3P@ss</pre>
</div>

أنواع الـ Secret: `Opaque` (الافتراضي), `kubernetes.io/tls`, `kubernetes.io/dockerconfigjson` (للـ image pull), `basic-auth`, `ssh-auth`, `service-account-token` (قديم).

```bash
kubectl create configmap app-config --from-literal=LOG_LEVEL=info --from-file=app.properties
kubectl create secret generic db-creds --from-literal=DB_PASSWORD='S3cur3P@ss'
kubectl create secret tls shop-tls --cert=tls.crt --key=tls.key
kubectl create secret docker-registry regcred \
  --docker-server=registry.example.com --docker-username=me --docker-password='...'
echo -n 'S3cur3P@ss' | base64          # encode manually (-n avoids a trailing newline)
kubectl get secret db-creds -o jsonpath='{.data.DB_PASSWORD}' | base64 -d
```

```yaml
apiVersion: v1
kind: ConfigMap
metadata: { name: app-config }
data:
  LOG_LEVEL: "info"
  FEATURE_X: "enabled"
---
apiVersion: v1
kind: Secret
metadata: { name: db-creds }
type: Opaque
stringData:                 # plain text; Kubernetes stores it base64-encoded in .data
  DB_PASSWORD: "S3cur3P@ss"
```

`stringData` بتكتب فيها عادي و Kubernetes بيعمل الـ base64. مع `data` لازم تعمله إنت، وماتنساش **`echo -n`**: من غيرها فيه newline في آخر الـ password!

## 2. توصّلهم للـ Pod

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 250" role="img" aria-label="Two ways to consume config">
<marker id="m101" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="90" width="150" height="66" rx="3"/><text class="vz-label" x="95" y="119.5" text-anchor="middle">ConfigMap</text><text class="vz-sub" x="95" y="137.5" text-anchor="middle">LOG_LEVEL=info</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="300" y="25" width="180" height="60" rx="3"/><text class="vz-label" x="390" y="51.5" text-anchor="middle">env variable</text><text class="vz-sub" x="390" y="69.5" text-anchor="middle">read once at start</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="170,110 297,60" marker-end="url(#m101)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="300" y="160" width="180" height="60" rx="3"/><text class="vz-label" x="390" y="186.5" text-anchor="middle">mounted file</text><text class="vz-sub" x="390" y="204.5" text-anchor="middle">/etc/app/LOG_LEVEL</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="170,136 297,185" marker-end="url(#m101)"/></g>
<g data-only="4"><rect class="vz-box vz-kernel" x="20" y="90" width="150" height="66" rx="3"/><text class="vz-label" x="95" y="119.5" text-anchor="middle">ConfigMap</text><text class="vz-sub" x="95" y="137.5" text-anchor="middle">LOG_LEVEL=debug</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="500" y="60" text-anchor="start">still info</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="500" y="195" text-anchor="start">debug, in about 1 min</text></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="500" y="60" text-anchor="start">rollout restart, then debug</text></g>
</svg>
<ol class="mld-captions">
<li>عندك قيمة في ConfigMap.</li>
<li>كـ <b>env</b>: الـ process بيقراها مرة واحدة وهو بيبدأ.</li>
<li>كـ <b>file</b> جوه volume.</li>
<li>غيّرت القيمة: الملف اتحدّث لوحده، والـ env <b>لسه القديمة</b>.</li>
<li>علشان الـ env تتغير: <code>kubectl rollout restart</code>.</li>
</ol>
</div>

```yaml
apiVersion: v1
kind: Pod
metadata: { name: app }
spec:
  containers:
    - name: app
      image: myapp:1.0
      envFrom:                              # all keys as env vars
        - configMapRef: { name: app-config }
      env:
        - name: DB_PASSWORD                 # one key
          valueFrom:
            secretKeyRef: { name: db-creds, key: DB_PASSWORD }
        - name: POD_IP                      # Downward API
          valueFrom:
            fieldRef: { fieldPath: status.podIP }
      volumeMounts:
        - { name: config, mountPath: /etc/app, readOnly: true }
        - { name: creds, mountPath: /etc/creds, readOnly: true }
  imagePullSecrets:
    - name: regcred
  volumes:
    - name: config
      configMap: { name: app-config }
    - name: creds
      secret:
        secretName: db-creds
        defaultMode: 0400
```

- الاستثناء: volume بـ **`subPath`** مابيتحدّثش.
- الـ app لازم **يعيد قراية** الملف. اتحديث الملف مش معناه إن nginx عمل reload.

<div class="mld-quiz" data-answer="1">
<p class="q">غيّرت password في Secret متوصّل كـ env. الـ Pods لسه بالقديم. الحل؟</p>
<button><code>kubectl apply</code> تاني</button>
<button><code>kubectl rollout restart deployment/app</code></button>
<button>تستنى دقيقة</button>
<p class="why">env بتتقري وقت الـ start بس. لو volume كان هيتحدث لوحده.</p>
</div>

## 3. الصح في production

- **مفيش Secrets في Git.** بدايل: **External Secrets Operator** (Vault, AWS SM)، Sealed Secrets، SOPS، Secrets Store CSI.
- شغّل **encryption at rest**.
- ملفات أحسن من env للأسرار: الـ env بتتسرب في logs و crash dumps وبتتورّث للـ child processes.
- اقفل `get` و `list` على الـ Secrets بـ RBAC. **`list` بيرجّع القيم كمان!**
- `immutable: true` للي مش هيتغير: أأمن وأخف على الـ API server.
- **Reloader** بيعمل restart لوحده لما الـ config يتغير.

## 4. Encryption at rest

<span class="exam-tag">CKS</span>

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 220" role="img" aria-label="Encrypting Secrets at rest">
<marker id="m102" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="60" width="150" height="60" rx="3"/><text class="vz-label" x="95" y="86.5" text-anchor="middle">kubectl</text><text class="vz-sub" x="95" y="104.5" text-anchor="middle">create secret</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="240" y="60" width="180" height="60" rx="3"/><text class="vz-label" x="330" y="86.5" text-anchor="middle">API server</text><text class="vz-sub" x="330" y="104.5" text-anchor="middle">EncryptionConfiguration</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="170,90 237,90" marker-end="url(#m102)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="500" y="60" width="190" height="60" rx="3"/><text class="vz-label" x="595" y="86.5" text-anchor="middle">etcd</text><text class="vz-sub" x="595" y="104.5" text-anchor="middle">k8s:enc:aescbc:v1:...</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="420,90 497,90" marker-end="url(#m102)"/></g>
<g data-only="4"><rect class="vz-box vz-kernel" x="500" y="140" width="190" height="50" rx="3"/><text class="vz-label" x="595" y="161.5" text-anchor="middle">old secrets</text><text class="vz-sub" x="595" y="179.5" text-anchor="middle">still plain text!</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="330" y="175" text-anchor="middle">get secrets | replace -f -</text></g>
</svg>
<ol class="mld-captions">
<li>الـ Secret جاي عادي.</li>
<li>الـ API server بيشفّره <b>قبل</b> ما يكتبه.</li>
<li>في etcd بقى مش مقروء، وأوله اسم الـ provider.</li>
<li>بس القديم <b>لسه plain text</b>. لازم تعيد كتابتهم كلهم.</li>
</ol>
</div>

```yaml
# /etc/kubernetes/enc/encryption-config.yaml  (each control-plane node)
apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
  - resources: [secrets]
    providers:
      - aescbc:                 # first provider = used for new writes
          keys:
            - name: key1
              secret: <base64 32-byte key>   # head -c 32 /dev/urandom | base64
      - identity: {}            # fallback so existing plaintext stays readable
```

1. زوّد `--encryption-provider-config=...` في `/etc/kubernetes/manifests/kube-apiserver.yaml`، و**mount الفولدر** (`hostPath` + `volumeMount`). نسيان الـ mount أشهر غلطة: الـ API server مش هيقوم.
2. استنى الـ static Pod يرجع.
3. أعد كتابة القديم وتأكد:

```bash
kubectl get secrets -A -o json | kubectl replace -f -
# verify directly in etcd — value should start with k8s:enc:aescbc:v1:
ETCDCTL_API=3 etcdctl --cacert=... --cert=... --key=... get /registry/secrets/default/db-creds | hexdump -C | head
```

أول provider في القايمة هو اللي بيكتب، والباقي للقراية. الأنواع: `identity` (مفيش), `aescbc`, `aesgcm`, `secretbox`, و **`kms` v2** (الأحسن في production، وعلى EKS بـ KMS).

<div class="mld-quiz" data-answer="1">
<p class="q">حطيت <code>identity: {}</code> أول واحد في الـ providers وبعده <code>aescbc</code>. الـ Secrets الجديدة؟</p>
<button>متشفرة</button>
<button>plain text</button>
<button>error</button>
<p class="why">الأول هو اللي بيكتب. و <code>identity</code> = من غير تشفير. لازم <code>aescbc</code> الأول.</p>
</div>

## Exercises

??? question "1. اعمل ConfigMap من ملف nginx.conf وركّبه مكان الملف الأصلي من غير ما تغطي باقي الفولدر."
    ```yaml
    volumeMounts:
      - name: conf
        mountPath: /etc/nginx/nginx.conf
        subPath: nginx.conf
    volumes:
      - name: conf
        configMap: { name: nginx-conf }
    ```
    `subPath` بيركّب ملف واحد. التمن: مابيتحدّثش لوحده.

??? question "2. الـ app بيقول password غلط، وانت متأكد منه."
    غالباً newline: `kubectl get secret x -o jsonpath='{.data.pw}' | base64 -d | xxd | tail -1`. لو آخره `0a` يبقى اتعمل بـ `echo` من غير `-n`.

## Quick recap

- [x] ConfigMap عادي، Secret = base64.
- [x] volume بيتحدث (إلا `subPath`)، env لأ.
- [x] Encryption: config + flag + mount + إعادة كتابة.
- [x] الأسرار بره Git.

## Resources

- [ConfigMaps](https://kubernetes.io/docs/concepts/configuration/configmap/) · [Secrets](https://kubernetes.io/docs/concepts/configuration/secret/) · [Encrypting data at rest](https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/)
