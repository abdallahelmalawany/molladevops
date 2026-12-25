---
tags:
  - Kubernetes
  - CKA
---

# Observability & Troubleshooting

<span class="exam-tag">CKA · 30% من الامتحان</span>

!!! abstract "الدرس ده في 30 ثانية"
    - الترتيب: **Scope ← Inspect ← Isolate ← Fix ← Verify**.
    - 4 أوامر بيحلوا 80%: `get` ثم `describe` ثم `logs --previous` ثم `get events`.
    - من غير shell في الـ image؟ **`kubectl debug`**.
    - الـ node نفسها؟ `systemctl status kubelet` و `journalctl -u kubelet` و `crictl`.

## 1. تمشي إزاي؟

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 270" role="img" aria-label="Troubleshooting a request from outside in">
<marker id="m161" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="10" y="90" width="105" height="60" rx="3"/><text class="vz-label" x="62.5" y="116.5" text-anchor="middle">User</text><text class="vz-sub" x="62.5" y="134.5" text-anchor="middle">502!</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="150" y="90" width="115" height="60" rx="3"/><text class="vz-label" x="207.5" y="116.5" text-anchor="middle">Ingress</text><text class="vz-sub" x="207.5" y="134.5" text-anchor="middle">rule? class?</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="115,120 147,120" marker-end="url(#m161)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="300" y="90" width="115" height="60" rx="3"/><text class="vz-label" x="357.5" y="116.5" text-anchor="middle">Service</text><text class="vz-sub" x="357.5" y="134.5" text-anchor="middle">endpoints?</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="265,120 297,120" marker-end="url(#m161)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="450" y="90" width="115" height="60" rx="3"/><text class="vz-label" x="507.5" y="116.5" text-anchor="middle">Pod</text><text class="vz-sub" x="507.5" y="134.5" text-anchor="middle">Ready?</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="415,120 447,120" marker-end="url(#m161)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-kernel" x="600" y="90" width="105" height="60" rx="3"/><text class="vz-label" x="652.5" y="116.5" text-anchor="middle">Node</text><text class="vz-sub" x="652.5" y="134.5" text-anchor="middle">Ready?</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="565,120 597,120" marker-end="url(#m161)"/></g>
<g data-only="2"><text class="vz-label vz-mono" x="360" y="210" text-anchor="middle">kubectl describe ingress shop</text></g>
<g data-only="3"><text class="vz-label vz-mono" x="360" y="210" text-anchor="middle">kubectl get endpointslices</text></g>
<g data-only="4"><text class="vz-label vz-mono" x="360" y="210" text-anchor="middle">kubectl describe pod / logs --previous</text></g>
<g data-only="5"><text class="vz-label vz-mono" x="360" y="210" text-anchor="middle">journalctl -u kubelet</text></g>
</svg>
<ol class="mld-captions">
<li>المستخدم شايف 502. ابدأ من بره لجوه، حتة حتة.</li>
<li>الـ <b>Ingress</b> بيوجّه صح؟ فيه controller؟</li>
<li>الـ <b>Service</b> وراه حد؟ endpoints فاضية = labels أو readiness.</li>
<li>الـ <b>Pod</b> جاهز؟ بيقع؟ logs بتقول إيه؟</li>
<li>الـ <b>node</b> نفسها؟</li>
</ol>
</div>

1. **Scope**: واحد ولا الكل؟ `get nodes`، و `get pods -A | grep -v Running`، و `get events -A`.
2. **Inspect**: `describe`, `logs`, `logs --previous`.
3. **Isolate**: افترض سبب واحد وجرّبه (`exec`, `curl`, `nslookup`, `auth can-i`).
4. **Fix** وبعدين **Verify** إن المشكلة الأصلية راحت.

!!! danger "ماتمسحش الـ Pod الأول"
    `kubectl delete pod` قبل ما تقرا `describe` و `logs` = مسحت الدليل. خد الـ logs الأول.

## 2. الأوامر

```bash
kubectl top nodes                                  # needs metrics-server
kubectl top pods -A --sort-by=memory
kubectl get events -A --sort-by=.lastTimestamp
kubectl get events --field-selector type=Warning
kubectl logs <pod> --since=10m
kubectl logs <pod> -c <container> --previous
kubectl logs -l app=web --all-containers --prefix
kubectl exec -it <pod> -- sh
kubectl port-forward svc/backend 8080:80
kubectl debug -it <pod> --image=busybox:1.36 --target=app   # ephemeral debug container
kubectl debug node/<node> -it --image=ubuntu                # shell on a node (host FS at /host)
```

<div class="mld-term" data-title="distroless من غير shell" data-prompt="$">
<pre class="cmd">kubectl exec -it api-7d9 -- sh</pre>
<pre class="out">error: exec: "sh": executable file not found in $PATH</pre>
<pre class="cmd">kubectl debug -it api-7d9 --image=busybox:1.36 --target=app</pre>
<pre class="out">Defaulting debug container name to debugger-x7k2p.</pre>
<pre class="cmd">wget -qO- localhost:8080/healthz</pre>
<pre class="out">ok</pre>
</div>

الـ `kubectl debug` بيزوّد **ephemeral container** جوه نفس الـ Pod من غير restart، وبيشوف الـ processes بتاعة الـ app.

## 3. قاموس الأعراض

### الـ Pods

| العرض | السبب غالباً |
|---|---|
| `Pending` | CPU/memory، taint، affinity، PVC، quota |
| `CrashLoopBackOff` | الـ app بيقع، command غلط، config ناقص، liveness متشدد |
| `ImagePullBackOff` | tag غلط أو registry private |
| `OOMKilled` | memory limit |
| `CreateContainerConfigError` | ConfigMap / Secret / key ناقص |
| Running بس مش Ready | readiness probe |
| Rollout واقف | الـ Pods الجديدة مش Ready |

| Exit code | |
|---|---|
| `0` | خلص عادي |
| `1` | الـ app وقع |
| `126` / `127` | command مش executable / مش موجود |
| `137` | SIGKILL (OOM غالباً) |
| `139` | segfault |
| `143` | SIGTERM |

<div class="mld-quiz" data-answer="1">
<p class="q">الـ container بيطلع Exit Code 0 و CrashLoopBackOff. ليه؟</p>
<button>OOM</button>
<button>الـ command خلص عادي، والـ Deployment عايزه يفضل شغال</button>
<button>الـ image غلط</button>
<p class="why">مثلاً <code>command: ["echo","hi"]</code>. مع <code>restartPolicy: Always</code> هيتعاد للأبد. لو المفروض يخلص، استخدم Job.</p>
</div>

### الشبكة

| العرض | شوف |
|---|---|
| Service من غير endpoints | selector ضد labels، و readiness |
| DNS مش شغال | CoreDNS Pods، و NetworkPolicy على 53 |
| traffic مقفول | `get netpol -A` |
| 404 / 502 | class، rules، backend readiness |

### الـ nodes والـ control plane

| العرض | شوف | السبب |
|---|---|---|
| Node `NotReady` | `systemctl status kubelet containerd` | kubelet واقف، runtime، disk pressure، CNI، certificates |
| kubectl مش بيوصل | kubeconfig ثم `crictl ps -a` | context غلط أو API server واقع |
| Component واقع | `crictl logs` | غلطة في `/etc/kubernetes/manifests/*.yaml` |

```bash
# On a node
systemctl status kubelet containerd
journalctl -u kubelet -f
crictl ps -a
crictl logs <container-id>
cat /var/lib/kubelet/config.yaml
ls /etc/kubernetes/manifests/
```

<div class="mld-term" data-title="node NotReady" data-prompt="$">
<pre class="cmd">kubectl get nodes</pre>
<pre class="out">worker-1   NotReady   &lt;none&gt;   30d   v1.35.0</pre>
<pre class="cmd">ssh worker-1</pre>
<pre class="cmd">systemctl is-active kubelet</pre>
<pre class="out">inactive</pre>
<pre class="cmd">sudo systemctl enable --now kubelet</pre>
<pre class="cmd">exit</pre>
<pre class="cmd">kubectl get nodes</pre>
<pre class="out">worker-1   Ready      &lt;none&gt;   30d   v1.35.0</pre>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">عدّلت <code>kube-apiserver.yaml</code> و kubectl مابقاش بيرد. تشوف الـ error فين؟</p>
<button><code>kubectl logs</code></button>
<button><code>crictl ps -a</code> و <code>crictl logs</code>، أو <code>/var/log/pods/</code></button>
<button>تعيد تثبيت الـ cluster</button>
<p class="why">من غير API server مفيش kubectl. الـ kubelet والـ runtime لسه شغالين على الـ node.</p>
</div>

## 4. المراقبة الدايمة

| | الأدوات |
|---|---|
| **Metrics** | metrics-server (`top`, HPA) · **Prometheus** + kube-state-metrics + node-exporter |
| **Logs** | stdout ← `/var/log/pods` ← DaemonSet (Fluent Bit, Vector, Alloy) ← Loki / Elasticsearch |
| **Events** | بيعيشوا حوالي **ساعة** بس |
| **Traces** | OpenTelemetry ← Jaeger / Tempo |
| **Alerting** | Alertmanager ← Slack / PagerDuty |

الـ chart اسمه **kube-prometheus-stack** وبيسطّب أغلبهم مع بعض.

## Exercises

??? question "1. اعرض كل الـ Warning events في الـ cluster بالترتيب."
    `kubectl get events -A --field-selector type=Warning --sort-by=.lastTimestamp`

??? question "2. أكتر 5 Pods بياكلوا memory."
    `kubectl top pods -A --sort-by=memory | head -6`

??? question "3. عندك Deployment عليه 3 replicas و 0 Pods، ومفيش error في describe deployment."
    `kubectl describe rs -l app=<x>`: الرفض هناك — quota أو PodSecurity أو admission webhook أو ServiceAccount مش موجود.

## Quick recap

- [x] من بره لجوه: Ingress ← Service ← Pod ← Node.
- [x] `describe` · `logs --previous` · `get events` · `debug`.
- [x] على الـ node: `systemctl` · `journalctl -u kubelet` · `crictl`.
- [x] الدليل قبل المسح.

## Resources

- [Debug applications](https://kubernetes.io/docs/tasks/debug/debug-application/) · [Debug clusters](https://kubernetes.io/docs/tasks/debug/debug-cluster/) · [Ephemeral containers](https://kubernetes.io/docs/concepts/workloads/pods/ephemeral-containers/)
