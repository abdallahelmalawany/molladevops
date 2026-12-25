---
tags:
  - Kubernetes
  - CKA
---

# Networking, CNI & DNS

<span class="exam-tag">CKA</span>

!!! abstract "الدرس ده في 30 ثانية"
    - كل Pod ليه **IP خاص**، وأي Pod يكلم أي Pod **من غير NAT**.
    - Kubernetes مابيعملش ده بنفسه. الـ **CNI** (Calico, Cilium) هو اللي بيعمله.
    - **kube-proxy** بيخلي الـ Service IP الوهمي يوصل لـ Pod حقيقي.
    - **CoreDNS**: `<svc>.<ns>.svc.cluster.local`.

## 1. القواعد الأربعة

1. كل Pod ليه IP مختلف.
2. أي Pod يوصل لأي Pod على أي node من غير NAT.
3. الـ nodes والـ Pods يوصلوا لبعض من غير NAT.
4. الـ containers جوه نفس الـ Pod بينادوا بعض بـ `localhost`.

و 3 شبكات **ماينفعش يتداخلوا**:

| Range | مثال | مين بيحدده |
|---|---|---|
| Nodes | `10.0.1.0/24` | الـ infrastructure |
| Pods | `192.168.0.0/16` | `--pod-network-cidr` / الـ CNI |
| Services | `10.96.0.0/12` | `--service-cluster-ip-range` |

## 2. CNI

Pod اتولد. مين هيديله IP ويوصّله بالشبكة؟ الـ runtime بينادي الـ **CNI plugin**: "فيه Pod جديد، ظبّطه". الإعدادات في `/etc/cni/net.d/` والـ binaries في `/opt/cni/bin/`.

| Plugin | مشهور بـ |
|---|---|
| **Calico** | BGP أو VXLAN، و NetworkPolicy قوي |
| **Cilium** | eBPF، policies لحد L7، Hubble، وبديل لـ kube-proxy |
| **Flannel** | بسيط، بس **مابينفذش NetworkPolicy** |
| **AWS VPC CNI** | الافتراضي على EKS، والـ Pods بتاخد IPs حقيقية من الـ VPC |

### رحلة packet بين 2 nodes

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 258" role="img" aria-label="Pod to Pod across nodes">
<marker id="m061" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><rect x="15" y="20" width="320" height="210" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="25" y="38">Node 1</text></g>
<g><rect x="385" y="20" width="320" height="210" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="395" y="38">Node 2</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="40" y="60" width="130" height="56" rx="3"/><text class="vz-label" x="105" y="84.5" text-anchor="middle">Pod A</text><text class="vz-sub" x="105" y="102.5" text-anchor="middle">10.244.1.5</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="190" y="140" width="130" height="56" rx="3"/><text class="vz-label" x="255" y="173" text-anchor="middle">bridge / routes</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow-accent vz-dash" points="105,116 105,168 187,168" marker-end="url(#m061)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="400" y="140" width="130" height="56" rx="3"/><text class="vz-label" x="465" y="173" text-anchor="middle">bridge / routes</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow-accent vz-dash" points="320,168 397,168" marker-end="url(#m061)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="246" text-anchor="middle">VXLAN / BGP</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="555" y="60" width="130" height="56" rx="3"/><text class="vz-label" x="620" y="84.5" text-anchor="middle">Pod B</text><text class="vz-sub" x="620" y="102.5" text-anchor="middle">10.244.2.9</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow-accent vz-dash" points="530,168 620,168 620,119" marker-end="url(#m061)"/></g>
</svg>
<ol class="mld-captions">
<li>Pod A بيبعت لـ <code>10.244.2.9</code>. مايعرفش إن B على سيرفر تاني، ومش فارق معاه.</li>
<li>بيخرج من الـ Pod بـ <b>veth</b> (سلك وهمي) للـ node.</li>
<li>الـ node عارفة إن <code>10.244.2.0/24</code> عند Node 2. يا بتلفّه في tunnel (<b>VXLAN</b>) يا بتبعته على طول (<b>routing</b>).</li>
<li>وصل لـ Pod B، والـ source IP لسه بتاع Pod A الحقيقي.</li>
</ol>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">طبّقت NetworkPolicy تمنع كل حاجة، والـ Pods لسه بتكلم بعض. الـ CNI هو Flannel. المشكلة؟</p>
<button>الـ YAML غلط</button>
<button>Flannel مابينفذش NetworkPolicies</button>
<button>محتاج restart للـ Pods</button>
<p class="why">الـ API بيقبل الـ object عادي ومفيش أي error. بس لازم CNI بينفذه، زي Calico أو Cilium.</p>
</div>

## 3. kube-proxy

الـ Service IP **مش موجود على أي جهاز**. ده رقم وهمي، و kube-proxy بيكتب قاعدة على كل node: "أي حاجة رايحة للرقم ده، ابعتها لواحد من الـ Pods دول".

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 230" role="img" aria-label="A virtual Service IP becomes a Pod IP">
<marker id="m062" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="80" width="150" height="60" rx="3"/><text class="vz-label" x="95" y="106.5" text-anchor="middle">Client Pod</text><text class="vz-sub" x="95" y="124.5" text-anchor="middle">to 10.96.12.7:80</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="240" y="65" width="200" height="90" rx="3"/><text class="vz-label" x="340" y="98" text-anchor="middle">rules on this node</text><text class="vz-sub" x="340" y="116" text-anchor="middle">10.96.12.7:80 =</text><text class="vz-sub" x="340" y="134" text-anchor="middle">one of 3 Pods</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow-accent vz-dash" points="170,110 237,110" marker-end="url(#m062)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="520" y="15" width="180" height="50" rx="3"/><text class="vz-label" x="610" y="36.5" text-anchor="middle">backend-1</text><text class="vz-sub" x="610" y="54.5" text-anchor="middle">10.244.1.8:8080</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="520" y="85" width="180" height="50" rx="3"/><text class="vz-label" x="610" y="106.5" text-anchor="middle">backend-2</text><text class="vz-sub" x="610" y="124.5" text-anchor="middle">10.244.2.3:8080</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="520" y="155" width="180" height="50" rx="3"/><text class="vz-label" x="610" y="176.5" text-anchor="middle">backend-3</text><text class="vz-sub" x="610" y="194.5" text-anchor="middle">10.244.3.6:8080</text></g>
<g data-only="4"><polyline class="vz-arrow-accent vz-dash" points="440,110 517,110" marker-end="url(#m062)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="340" y="185" text-anchor="middle">destination rewritten (DNAT)</text></g>
<g data-only="5"><path d="M596 26L624 54M624 26L596 54" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="340" y="185" text-anchor="middle">not Ready = removed from the rules</text></g>
</svg>
<ol class="mld-captions">
<li>الـ client بيكلم IP الـ Service.</li>
<li>قبل ما الـ packet تخرج من الـ node، القواعد بتمسكها.</li>
<li>القواعد فيها الـ Pods الجاهزة، جاية من الـ <b>EndpointSlices</b>.</li>
<li>بتختار واحد وتغيّر العنوان لعنوانه. مفيش proxy process في النص، ده كله في الـ kernel.</li>
<li>Pod مابقاش Ready؟ بيتشال من القواعد في ثواني.</li>
</ol>
</div>

| Mode | |
|---|---|
| `iptables` | الافتراضي في أغلب الـ clusters، اختيار عشوائي |
| `ipvs` | algorithms أكتر، وأحسن مع آلاف الـ Services |
| `nftables` | البديل الحديث لـ iptables (GA في 1.33) |
| eBPF (Cilium) | من غير kube-proxy خالص |

الـ `Endpoints` API القديم بقى deprecated. استخدم `kubectl get endpointslices`.

## 4. CoreDNS

محدش بيحفظ IPs. كل Service بياخد اسم، والـ kubelet بيكتب عنوان CoreDNS في `/etc/resolv.conf` بتاع كل Pod.

```bash
# From any Pod
curl backend                                # same namespace
curl backend.production                     # other namespace
curl backend.production.svc.cluster.local   # FQDN
nslookup db-headless.production.svc.cluster.local   # headless → Pod IPs
```

| النوع | الشكل |
|---|---|
| Service | `my-svc.my-ns.svc.cluster.local` |
| Headless | بيرجّع IPs كل الـ Pods الجاهزة |
| StatefulSet Pod | `pod-0.my-headless.my-ns.svc.cluster.local` |
| SRV (named port) | `_http._tcp.my-svc.my-ns.svc.cluster.local` |
| Pod بالـ IP | `10-244-1-5.my-ns.pod.cluster.local` |

الـ policies: `ClusterFirst` (الافتراضي)، `Default` (إعدادات الـ node)، `ClusterFirstWithHostNet`، `None` + `dnsConfig`.

الـ Deployment اسمه `coredns`، بس الـ Service والـ label لسه `kube-dns` من أيام زمان. الإعدادات في ConfigMap اسمه `coredns`.

<div class="mld-term" data-title="DNS debugging" data-prompt="$">
<pre class="cmd">kubectl run tmp --rm -it --image=busybox:1.36 --restart=Never -- sh</pre>
<pre class="cmd">cat /etc/resolv.conf</pre>
<pre class="out">search default.svc.cluster.local svc.cluster.local cluster.local
nameserver 10.96.0.10
options ndots:5</pre>
<pre class="cmd">nslookup backend.production</pre>
<pre class="out">Name:   backend.production.svc.cluster.local
Address: 10.96.12.7</pre>
</div>

```bash
kubectl run tmp --rm -it --image=busybox:1.36 --restart=Never -- nslookup kubernetes.default
kubectl -n kube-system get pods -l k8s-app=kube-dns
kubectl -n kube-system logs -l k8s-app=kube-dns
kubectl -n kube-system get configmap coredns -o yaml
```

<div class="mld-quiz" data-answer="1">
<p class="q">من namespace <code>default</code> بتنادي <code>curl api</code> والـ Service في <code>shop</code>. النتيجة؟</p>
<button>هيشتغل</button>
<button>مش هيلاقيه. لازم <code>api.shop</code></button>
<button>هيرجّع كل الـ Pods</button>
<p class="why">الـ search domain الأول هو الـ namespace بتاعك: <code>api.default.svc.cluster.local</code>. وده مش موجود.</p>
</div>

## Exercises

??? question "1. الـ Pod بيوصل لـ 10.96.12.7 بس مش بيوصل بالاسم. المشكلة فين؟"
    DNS بس. `kubectl -n kube-system get pods -l k8s-app=kube-dns` والـ logs. وشوف لو فيه NetworkPolicy قافلة egress على port 53.

??? question "2. Pod بيوصل للـ Pod IP على طول، بس مش عن طريق الـ Service IP."
    kube-proxy أو الـ endpoints. `kubectl get endpointslices -l kubernetes.io/service-name=<svc>`: فاضية؟ الـ selector أو الـ readiness. مليانة؟ شوف kube-proxy على الـ node.

??? question "3. ليه `curl api.github.com` من Pod بيعمل كذا DNS query؟"
    `ndots:5`: الاسم فيه أقل من 5 نقط، فبيجرّب الـ search domains الأول. نقطة في الآخر (`api.github.com.`) بتخليه يسأل مرة واحدة.

## Quick recap

- [x] شبكة مفتوحة: IP لكل Pod ومن غير NAT.
- [x] CNI بيبني الشبكة. و Flannel من غير NetworkPolicy.
- [x] kube-proxy + EndpointSlices = الـ Service IP يشتغل.
- [x] CoreDNS: `svc.ns.svc.cluster.local`.

## Resources

- [Cluster networking](https://kubernetes.io/docs/concepts/cluster-administration/networking/) · [DNS for Services and Pods](https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/) · [Debugging DNS](https://kubernetes.io/docs/tasks/administer-cluster/dns-debugging-resolution/)
