---
tags:
  - Kubernetes
  - CKA
---

# Jobs & CronJobs

<span class="exam-tag">CKA</span>

!!! abstract "الدرس ده في 30 ثانية"
    - Deployment عايز الـ Pod يفضل شغال. **Job** عايزه **يخلص**.
    - `completions` كام نجاح، `parallelism` كام مع بعض، `backoffLimit` كام محاولة.
    - `restartPolicy` لازم **Never** أو **OnFailure**.
    - **CronJob** بيعمل Job كل ميعاد. و `Forbid` علشان مايتداخلوش.

## 1. Job

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 230" role="img" aria-label="A Job with completions 4 and parallelism 2">
<marker id="m091" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><text class="vz-label" x="20" y="30" text-anchor="start">completions: 4   parallelism: 2</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="40" y="60" width="130" height="50" rx="3"/><text class="vz-label" x="105" y="81.5" text-anchor="middle">pod-1</text><text class="vz-sub" x="105" y="99.5" text-anchor="middle">running</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="40" y="130" width="130" height="50" rx="3"/><text class="vz-label" x="105" y="151.5" text-anchor="middle">pod-2</text><text class="vz-sub" x="105" y="169.5" text-anchor="middle">running</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="40" y="60" width="130" height="50" rx="3"/><text class="vz-label" x="105" y="81.5" text-anchor="middle">pod-1</text><text class="vz-sub" x="105" y="99.5" text-anchor="middle">done  1/4</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="200" y="60" width="130" height="50" rx="3"/><text class="vz-label" x="265" y="81.5" text-anchor="middle">pod-3</text><text class="vz-sub" x="265" y="99.5" text-anchor="middle">running</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="40" y="130" width="130" height="50" rx="3"/><text class="vz-label" x="105" y="151.5" text-anchor="middle">pod-2</text><text class="vz-sub" x="105" y="169.5" text-anchor="middle">failed</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="200" y="130" width="130" height="50" rx="3"/><text class="vz-label" x="265" y="151.5" text-anchor="middle">pod-4</text><text class="vz-sub" x="265" y="169.5" text-anchor="middle">retry</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="200" y="60" width="130" height="50" rx="3"/><text class="vz-label" x="265" y="81.5" text-anchor="middle">pod-3</text><text class="vz-sub" x="265" y="99.5" text-anchor="middle">done  2/4</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="200" y="130" width="130" height="50" rx="3"/><text class="vz-label" x="265" y="151.5" text-anchor="middle">pod-4</text><text class="vz-sub" x="265" y="169.5" text-anchor="middle">done  3/4</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="360" y="60" width="130" height="50" rx="3"/><text class="vz-label" x="425" y="81.5" text-anchor="middle">pod-5</text><text class="vz-sub" x="425" y="99.5" text-anchor="middle">done  4/4</text></g>
<g data-step="4" class="keep"><text class="vz-label" style="fill:var(--vz-accent)" x="590" y="100" text-anchor="middle">Complete</text></g>
</svg>
<ol class="mld-captions">
<li>عايزين 4 نجاحات، واتنين بس في نفس الوقت.</li>
<li>واحد خلص (exit 0)؟ اللي بعده يبدأ.</li>
<li>واحد فشل؟ يتعمل بداله. لحد <code>backoffLimit</code> محاولات.</li>
<li>وصلنا 4/4. الـ Job بقى <b>Complete</b>، والـ Pods فاضلة علشان تقرا الـ logs.</li>
</ol>
</div>

```yaml
apiVersion: batch/v1
kind: Job
metadata: { name: db-migration }
spec:
  completions: 1              # successful Pods needed
  parallelism: 1              # Pods running at once
  backoffLimit: 3             # retries before marking Failed
  activeDeadlineSeconds: 600  # hard time limit for the whole Job
  ttlSecondsAfterFinished: 3600   # auto-delete Job + Pods after 1h
  template:
    spec:
      restartPolicy: Never    # Never or OnFailure — never Always
      containers:
        - name: migrate
          image: myapp-migrator:1.0
          command: ["./migrate.sh"]
```

```bash
kubectl create job once --image=busybox -- echo hello
kubectl get jobs
kubectl logs job/db-migration
kubectl wait --for=condition=complete job/db-migration --timeout=120s
```

| النمط | الإعدادات |
|---|---|
| مرة واحدة | `completions: 1` |
| عدد ثابت بالتوازي | `completions: 10`, `parallelism: 3` |
| Work queue | `parallelism: N` من غير `completions` |
| كل Pod ليه رقم | `completionMode: Indexed` ← `JOB_COMPLETION_INDEX` |

وكمان: `podFailurePolicy` (وقّف على طول لو exit code معين)، `backoffLimitPerIndex`، `suspend: true` (بيستخدمه **Kueue**).

<div class="mld-quiz" data-answer="1">
<p class="q"><code>restartPolicy: Never</code> والـ container بيفشل. مين بيعيد المحاولة؟</p>
<button>الـ kubelet بيعيد نفس الـ container</button>
<button>الـ Job controller بيعمل Pod جديد</button>
<button>محدش</button>
<p class="why"><code>OnFailure</code> بيعيد جوه نفس الـ Pod (والـ logs القديمة بتضيع أسرع). <code>Never</code> بيعمل Pod جديد كل مرة، فتلاقي logs كل محاولة.</p>
</div>

## 2. CronJob

```yaml
apiVersion: batch/v1
kind: CronJob
metadata: { name: nightly-backup }
spec:
  schedule: "0 2 * * *"           # min hour day month weekday — 02:00 daily
  timeZone: "Africa/Cairo"        # optional (GA since 1.27); default = controller-manager TZ
  concurrencyPolicy: Forbid       # Allow | Forbid | Replace
  startingDeadlineSeconds: 300
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 1
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - name: backup
              image: db-backup:1.0
```

```text
┌───── minute (0-59)
│ ┌─── hour (0-23)
│ │ ┌─ day of month (1-31)
│ │ │ ┌ month (1-12)
│ │ │ │ ┌ day of week (0-6, 0 = Sunday)
0 2 * * *      every day at 02:00
*/15 * * * *   every 15 minutes
0 9 * * 1-5    09:00, Monday to Friday
```

```bash
kubectl create cronjob nightly --image=busybox --schedule="*/5 * * * *" -- date
kubectl create job manual-run --from=cronjob/nightly-backup    # trigger now
kubectl get cronjobs,jobs
```

| `concurrencyPolicy` | لو القديم لسه شغال |
|---|---|
| `Allow` (الافتراضي) | يشتغلوا مع بعض |
| `Forbid` | الجديد يتلغي. الأأمن للـ backup والـ migrations |
| `Replace` | يموّت القديم ويبدأ الجديد |

- من غير `timeZone` بياخد توقيت الـ controller-manager (غالباً **UTC**). اكتب `Africa/Cairo`.
- `batch/v1beta1` اتشالت من 1.25.
- [crontab.guru](https://crontab.guru) بيشرح أي schedule.

<div class="mld-quiz" data-answer="1">
<p class="q">backup كل ساعة، وساعات بياخد 70 دقيقة. الـ policy؟</p>
<button>Allow</button>
<button>Forbid</button>
<button>Replace</button>
<p class="why">Allow = اتنين backup فوق بعض. Replace = الـ backup عمره ما هيخلص. Forbid = يستنى الميعاد اللي بعده.</p>
</div>

## Exercises

??? question "1. شغّل الـ nightly-backup دلوقتي حالاً."
    `kubectl create job manual-$(date +%s) --from=cronjob/nightly-backup`

??? question "2. الـ Jobs القديمة مالية الـ namespace."
    `ttlSecondsAfterFinished: 3600` في الـ Job. وفي الـ CronJob: `successfulJobsHistoryLimit` و `failedJobsHistoryLimit`.

??? question "3. Job فيه Istio sidecar ومابيخلصش أبداً."
    الـ container الأساسي خلص بس الـ sidecar لسه شغال. الحل native sidecar (`initContainers` + `restartPolicy: Always`): مابيمنعش الـ Job إنه يكمّل.

## Quick recap

- [x] Job لحد ما يخلص. `Never` أو `OnFailure` بس.
- [x] `completions` · `parallelism` · `backoffLimit` · `ttlSecondsAfterFinished`.
- [x] CronJob: `Forbid` و `timeZone`.
- [x] تشغيل يدوي: `create job --from=cronjob/<name>`.

## Resources

- [Jobs](https://kubernetes.io/docs/concepts/workloads/controllers/job/) · [CronJob](https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/)
