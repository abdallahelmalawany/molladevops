---
tags:
  - Kubernetes
  - CKA
---

# Storage

<span class="exam-tag">CKA</span>

!!! abstract "الدرس ده في 30 ثانية"
    - ملفات الـ container **بتضيع** مع الـ restart.
    - **PVC** = طلب ("عايز 10Gi"). **PV** = الـ disk الحقيقي. **StorageClass** = الوصفة اللي بتعمل PV لوحدها.
    - **RWO** = node واحدة (EBS). **RWX** = nodes كتير (EFS, NFS).
    - PVC واقف **Pending**؟ ممكن يكون عادي: `WaitForFirstConsumer` مستني Pod.

## 1. حاجات مؤقتة

| Type | لإيه |
|---|---|
| `emptyDir` | مساحة مؤقتة بين containers نفس الـ Pod. بتموت **مع الـ Pod** (مش مع restart الـ container) |
| `configMap` / `secret` / `downwardAPI` / `projected` | config كملفات |
| `hostPath` | فولدر من الـ node. **خطر**، للـ node agents بس |
| `image` | محتوى OCI image كـ volume (جديد) |

```yaml
spec:
  containers:
    - name: app
      image: myapp:1.0
      volumeMounts:
        - { name: cache, mountPath: /tmp/cache }
        - { name: node-logs, mountPath: /var/log/host, readOnly: true }
  volumes:
    - name: cache
      emptyDir: { sizeLimit: 1Gi }
    - name: node-logs
      hostPath:
        path: /var/log
        type: Directory
```

## 2. PV و PVC و StorageClass

زي **تأجير عربية**: الـ PVC هو الطلب ("عربية 5 راكب")، والـ PV هي العربية نفسها، والـ StorageClass هي الشركة اللي بتجهّزها أول ما تطلب.

<div class="mld-stepper" data-interval="3800">
<svg viewBox="0 0 720 300" role="img" aria-label="Dynamic provisioning with WaitForFirstConsumer">
<marker id="m111" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="30" width="150" height="60" rx="3"/><text class="vz-label" x="95" y="56.5" text-anchor="middle">PVC</text><text class="vz-sub" x="95" y="74.5" text-anchor="middle">10Gi, RWO, gp3</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="250" y="65" text-anchor="start">Pending (normal!)</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="20" y="190" width="150" height="60" rx="3"/><text class="vz-label" x="95" y="216.5" text-anchor="middle">Pod</text><text class="vz-sub" x="95" y="234.5" text-anchor="middle">uses the PVC</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="95,190 95,93" marker-end="url(#m111)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="270" y="190" width="160" height="60" rx="3"/><text class="vz-label" x="350" y="216.5" text-anchor="middle">Scheduler</text><text class="vz-sub" x="350" y="234.5" text-anchor="middle">node in us-east-1a</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="170,220 267,220" marker-end="url(#m111)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="270" y="30" width="160" height="60" rx="3"/><text class="vz-label" x="350" y="56.5" text-anchor="middle">StorageClass</text><text class="vz-sub" x="350" y="74.5" text-anchor="middle">ebs.csi.aws.com</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="350,190 350,93" marker-end="url(#m111)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="540" y="30" width="160" height="60" rx="3"/><text class="vz-label" x="620" y="56.5" text-anchor="middle">EBS volume</text><text class="vz-sub" x="620" y="74.5" text-anchor="middle">created in 1a</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="430,60 537,60" marker-end="url(#m111)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-app" x="540" y="190" width="160" height="60" rx="3"/><text class="vz-label" x="620" y="216.5" text-anchor="middle">PV</text><text class="vz-sub" x="620" y="234.5" text-anchor="middle">bound to the PVC</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="620,90 620,187" marker-end="url(#m111)"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="285" text-anchor="middle">volume and Pod are in the same zone</text></g>
</svg>
<ol class="mld-captions">
<li>عملت PVC. فضل <b>Pending</b>، ودي مش مشكلة.</li>
<li>عملت Pod بيستخدمه.</li>
<li>الـ scheduler اختار node في zone معينة <b>الأول</b>.</li>
<li>دلوقتي الـ CSI driver يعمل الـ EBS في <b>نفس الـ zone</b>.</li>
<li>PV اتعمل واتربط بالـ PVC، والـ Pod اشتغل. من غير الترتيب ده ممكن الـ disk يطلع في 1b والـ Pod في 1a وما يتقابلوش أبداً.</li>
</ol>
</div>

| Object | Scope | مين بيعمله |
|---|---|---|
| **PV** | Cluster | الـ admin أو CSI |
| **PVC** | Namespace | الـ developer |
| **StorageClass** | Cluster | الـ admin |

الربط **1:1**. PVC بـ 5Gi ممكن ياخد PV بـ 10Gi كله، والباقي ضاع.

### Access modes

| Mode | | |
|---|---|---|
| ReadWriteOnce | RWO | كتابة من **node** واحدة (ممكن كذا Pod عليها!) |
| ReadOnlyMany | ROX | قراية من nodes كتير |
| ReadWriteMany | RWX | كتابة من nodes كتير (EFS, NFS, CephFS) |
| ReadWriteOncePod | RWOP | كتابة من **Pod** واحد بس (GA 1.29) |

### مسحت الـ PVC، الداتا راحت؟

| Reclaim policy | |
|---|---|
| `Delete` | **الـ disk نفسه بيتمسح**. الافتراضي في الـ dynamic! |
| `Retain` | الـ PV يفضل `Released`، وإنت تنضّفه |
| `Recycle` | deprecated |

!!! danger "production database"
    خلي الـ StorageClass بتاعها `reclaimPolicy: Retain`. `kubectl delete pvc` غلطة واحدة وراحت الداتا.

<div class="mld-quiz" data-answer="1">
<p class="q">الـ PV حالته Released ومفيش PVC جديد عارف ياخده. ليه؟</p>
<button>الحجم مش مناسب</button>
<button>لسه فيه <code>claimRef</code> للـ PVC القديم</button>
<button>محتاج restart</button>
<p class="why">مع <code>Retain</code> لازم تنضّف الداتا وتشيل الـ claimRef: <code>kubectl patch pv &lt;pv&gt; -p '{"spec":{"claimRef":null}}'</code>.</p>
</div>

### Static

```yaml
apiVersion: v1
kind: PersistentVolume
metadata: { name: pv-data }
spec:
  capacity: { storage: 10Gi }
  accessModes: [ReadWriteOnce]
  persistentVolumeReclaimPolicy: Retain
  storageClassName: manual
  hostPath: { path: /mnt/data }        # lab only
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata: { name: data-pvc }
spec:
  accessModes: [ReadWriteOnce]
  storageClassName: manual
  resources:
    requests: { storage: 5Gi }
```

### Dynamic (EBS) {#dynamic}

```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: gp3
  annotations:
    storageclass.kubernetes.io/is-default-class: "true"
provisioner: ebs.csi.aws.com           # out-of-tree CSI driver
parameters:
  type: gp3
  encrypted: "true"
volumeBindingMode: WaitForFirstConsumer   # create the volume in the Pod's AZ
reclaimPolicy: Delete
allowVolumeExpansion: true
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata: { name: data-pvc }
spec:
  accessModes: [ReadWriteOnce]
  storageClassName: gp3
  resources:
    requests: { storage: 10Gi }
---
apiVersion: v1
kind: Pod
metadata: { name: writer }
spec:
  containers:
    - name: app
      image: busybox:1.36
      command: ["sh", "-c", "echo hello > /data/test.txt && sleep 3600"]
      volumeMounts: [{ name: data, mountPath: /data }]
  volumes:
    - name: data
      persistentVolumeClaim: { claimName: data-pvc }
```

- `allowVolumeExpansion: true` → كبّر بتعديل `requests.storage`. **التصغير مستحيل.**
- من غير `storageClassName` بياخد الـ **default**. و `storageClassName: ""` معناها "من غير dynamic".
- الـ in-tree `kubernetes.io/aws-ebs` اتشال في **1.27**. سطّب `aws-ebs-csi-driver`.

## 3. CSI

واجهة قياسية تخلي أي شركة تكتب driver من غير ما تلمس كود Kubernetes. الـ driver جزئين: **controller** (يعمل disk ويوصّله) و **node plugin** (DaemonSet يعمل mount). وبيدعم snapshots و cloning و expansion.

| | EBS | EFS |
|---|---|---|
| Access | RWO، و AZ واحدة | RWX، و multi-AZ |
| لـ | databases | ملفات مشتركة و uploads |
| لكل PV | EBS volume | access point |

<div class="mld-quiz" data-answer="1">
<p class="q">Deployment بـ 3 replicas على 3 nodes، وكلهم بيكتبوا في نفس الفولدر. تختار؟</p>
<button>EBS بـ RWO</button>
<button>EFS بـ RWX</button>
<button>hostPath</button>
<p class="why">EBS بيتوصّل بـ node واحدة. الـ 2 التانيين هيفضلوا ContainerCreating بـ <code>Multi-Attach error</code>.</p>
</div>

## 4. مشاكل هتقابلك

| الحالة | غالباً | الحل |
|---|---|---|
| PVC `Pending` | `WaitForFirstConsumer` (عادي)، class غلط، CSI واقع | `describe pvc` |
| `ContainerCreating` كتير | attach فشل، AZ تانية، Multi-Attach | `describe pod` + logs الـ CSI |
| PV `Released` | `Retain` + claimRef | امسح `claimRef` |

<div class="mld-term" data-title="PVC Pending: عادي ولا مشكلة؟" data-prompt="$">
<pre class="cmd">kubectl get pvc</pre>
<pre class="out">NAME       STATUS    VOLUME   CAPACITY   ACCESS MODES   STORAGECLASS   AGE
data-pvc   Pending                                      gp3            1m</pre>
<pre class="cmd">kubectl describe pvc data-pvc | tail -2</pre>
<pre class="out">  Normal  WaitForFirstConsumer  persistentvolume-controller
  waiting for first consumer to be created before binding</pre>
<pre class="note">عادي. اعمل الـ Pod</pre>
</div>

## Exercises

??? question "1. الـ database محتاجة 50Gi بدل 20Gi من غير توقف."
    ```bash
    kubectl patch pvc data-db-0 -p '{"spec":{"resources":{"requests":{"storage":"50Gi"}}}}'
    kubectl get pvc data-db-0 -w
    ```
    محتاج `allowVolumeExpansion: true`. أغلب الـ drivers بتكبّر الـ filesystem والـ Pod شغال.

??? question "2. الـ container عمل restart. الـ emptyDir فاضي؟"
    لأ. بيموت مع **الـ Pod** مش مع الـ container.

## Quick recap

- [x] emptyDir عمره عمر الـ Pod. hostPath خطر.
- [x] PVC (طلب) ← StorageClass (وصفة) ← PV (disk).
- [x] RWO node واحدة، RWX كتير، RWOP Pod واحد.
- [x] `Delete` بيمسح الـ disk. و `WaitForFirstConsumer` علشان الـ AZ.

## Resources

- [Persistent volumes](https://kubernetes.io/docs/concepts/storage/persistent-volumes/) · [Storage classes](https://kubernetes.io/docs/concepts/storage/storage-classes/)
