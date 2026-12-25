---
tags:
  - Kubernetes
  - CKA
---

# Services, Ingress & Gateway API

<span class="exam-tag">CKA</span>

!!! abstract "الدرس ده في 30 ثانية"
    - الـ Pods بتتغير. الـ **Service** عنوان ثابت قدامهم.
    - **ClusterIP** جوه · **NodePort** على كل node · **LoadBalancer** للإنترنت.
    - `port` بتاع الـ Service، و `targetPort` بتاع الـ container.
    - **Ingress** = HTTP routing، ومحتاج **controller**. من غيره مابيعملش حاجة.
    - **Gateway API** هو اللي جاي، و ingress-nginx **اتقفل** في مارس 2026.

## 1. Service

زي رقم **خدمة العملاء**: الموظفين بيتغيروا كل يوم، والرقم ثابت.

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 290" role="img" aria-label="Service types build on each other">
<marker id="m071" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="285" y="200" width="150" height="56" rx="3"/><text class="vz-label" x="360" y="224.5" text-anchor="middle">Pods</text><text class="vz-sub" x="360" y="242.5" text-anchor="middle">:8080</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="285" y="110" width="150" height="56" rx="3"/><text class="vz-label" x="360" y="134.5" text-anchor="middle">ClusterIP</text><text class="vz-sub" x="360" y="152.5" text-anchor="middle">inside only</text></g>
<g data-step="1" class="keep"><polyline class="vz-arrow" points="360,166 360,197" marker-end="url(#m071)"/></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="60" y="110" width="150" height="56" rx="3"/><text class="vz-label" x="135" y="134.5" text-anchor="middle">NodePort</text><text class="vz-sub" x="135" y="152.5" text-anchor="middle">any node :30080</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="210,138 282,138" marker-end="url(#m071)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="60" y="15" width="150" height="56" rx="3"/><text class="vz-label" x="135" y="39.5" text-anchor="middle">LoadBalancer</text><text class="vz-sub" x="135" y="57.5" text-anchor="middle">cloud LB, public</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="135,71 135,107" marker-end="url(#m071)"/></g>
<g data-only="4"><rect class="vz-box vz-hw" x="510" y="110" width="180" height="56" rx="3"/><text class="vz-label" x="600" y="134.5" text-anchor="middle">Headless</text><text class="vz-sub" x="600" y="152.5" text-anchor="middle">clusterIP: None</text></g>
<g data-only="4"><polyline class="vz-arrow-accent vz-dash" points="600,166 600,228 438,228" marker-end="url(#m071)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="600" y="255" text-anchor="middle">DNS returns Pod IPs</text></g>
</svg>
<ol class="mld-captions">
<li><b>ClusterIP</b> (الافتراضي): IP وهمي جوه الـ cluster بس. لكلام الـ microservices مع بعض.</li>
<li><b>NodePort</b>: نفسه + port ثابت (30000–32767) على <b>كل</b> node.</li>
<li><b>LoadBalancer</b>: نفسهم + load balancer حقيقي من الـ cloud قدامهم.</li>
<li><b>Headless</b>: من غير IP وهمي. الـ DNS بيرجّع عناوين الـ Pods نفسها. للـ StatefulSets.</li>
</ol>
</div>

وفيه **ExternalName**: مجرد CNAME لعنوان بره.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: backend
spec:
  type: ClusterIP
  selector:
    app: backend
  ports:
    - name: http
      port: 80          # Service port
      targetPort: 8080  # container port (number or named port)
---
apiVersion: v1
kind: Service
metadata: { name: web-nodeport }
spec:
  type: NodePort
  selector: { app: web }
  ports:
    - port: 80
      targetPort: 8080
      nodePort: 30080     # optional; auto-assigned if omitted
---
apiVersion: v1
kind: Service
metadata:
  name: web-lb
  annotations:            # AWS Load Balancer Controller → NLB
    service.beta.kubernetes.io/aws-load-balancer-type: external
    service.beta.kubernetes.io/aws-load-balancer-scheme: internet-facing
spec:
  type: LoadBalancer
  selector: { app: web }
  ports:
    - port: 80
      targetPort: 8080
```

```bash
kubectl expose deployment web --port=80 --target-port=8080 --type=NodePort
kubectl get svc,endpointslices -l app=web
```

| | ClusterIP | NodePort | LoadBalancer |
|---|---|---|---|
| يتوصله منين | جوه الـ cluster | أي node IP على port عالي | الإنترنت |
| محتاج cloud | لأ | لأ | أيوه (أو MetalLB) |
| التكلفة | مجاني | مجاني | LB لكل Service |

Fields مفيدة: `sessionAffinity: ClientIP` · `externalTrafficPolicy: Local` (يحافظ على IP العميل) · `internalTrafficPolicy` · `trafficDistribution: PreferClose`.

<div class="mld-quiz" data-answer="1">
<p class="q">الـ container بيسمع على 3000، وعايز الناس تكلم الـ Service على 80. تكتب إيه؟</p>
<button><code>port: 3000</code>, <code>targetPort: 80</code></button>
<button><code>port: 80</code>, <code>targetPort: 3000</code></button>
<button><code>nodePort: 80</code></button>
<p class="why"><code>port</code> = اللي بره بيشوفه. <code>targetPort</code> = الهدف جوه الـ container.</p>
</div>

## 2. Ingress

10 apps = 10 load balancers = فاتورة كبيرة. الـ **Ingress** بيحط كلهم ورا واحد، ويوزّع بالـ host والـ path، ويعمل TLS.

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 240" role="img" aria-label="One load balancer, many services">
<marker id="m072" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="15" y="90" width="130" height="56" rx="3"/><text class="vz-label" x="80" y="114.5" text-anchor="middle">Browser</text><text class="vz-sub" x="80" y="132.5" text-anchor="middle">shop.example.com</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="210" y="80" width="150" height="76" rx="3"/><text class="vz-label" x="285" y="114.5" text-anchor="middle">Ingress controller</text><text class="vz-sub" x="285" y="132.5" text-anchor="middle">TLS, host, path</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow-accent vz-dash" points="145,118 207,118" marker-end="url(#m072)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="450" y="25" width="110" height="50" rx="3"/><text class="vz-label" x="505" y="55" text-anchor="middle">api-svc</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="450" y="160" width="110" height="50" rx="3"/><text class="vz-label" x="505" y="190" text-anchor="middle">web-svc</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="360,100 447,55" marker-end="url(#m072)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="360,136 447,180" marker-end="url(#m072)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="400" y="60" text-anchor="middle">/api</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="390" y="178" text-anchor="middle">/</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="600" y="25" width="100" height="50" rx="3"/><text class="vz-label" x="650" y="55" text-anchor="middle">api Pods</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="600" y="160" width="100" height="50" rx="3"/><text class="vz-label" x="650" y="190" text-anchor="middle">web Pods</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="560,50 597,50" marker-end="url(#m072)"/></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="560,185 597,185" marker-end="url(#m072)"/></g>
</svg>
<ol class="mld-captions">
<li>المتصفح بيكلم الـ domain، وعنوانه الـ load balancer الوحيد.</li>
<li>الـ <b>Ingress controller</b> (Pod فيه proxy) بيفك الـ TLS ويقرا الـ host والـ path.</li>
<li><code>/api</code> لـ Service، والباقي لـ Service تاني.</li>
<li>ومنهم للـ Pods.</li>
</ol>
</div>

الـ **Ingress object مجرد ورقة تعليمات**. الـ **controller** هو اللي بيقراها. مش موجود؟ مش هيحصل حاجة ومفيش error.

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
spec:
  ingressClassName: traefik        # replaces the deprecated kubernetes.io/ingress.class annotation
  tls:
    - hosts: [shop.example.com]
      secretName: shop-tls          # kubernetes.io/tls Secret (or issued by cert-manager)
  rules:
    - host: shop.example.com
      http:
        paths:
          - path: /api
            pathType: Prefix        # Prefix | Exact | ImplementationSpecific
            backend:
              service: { name: api-svc, port: { number: 80 } }
          - path: /
            pathType: Prefix
            backend:
              service: { name: web-svc, port: { number: 80 } }
```

!!! warning "ingress-nginx اتقفل (مارس 2026)"
    الـ controller بتاع المجتمع `kubernetes/ingress-nginx` مابقاش فيه releases ولا security patches. القديم لسه شغال، بس الجديد: **Gateway API** أو controller بيتصان (Traefik, F5 NGINX, AWS LB Controller).

    وكمان `v1beta1` Ingress اتشالت من 1.22. استخدم `networking.k8s.io/v1`.

## 3. Gateway API

البديل: كل واحد ليه الجزء بتاعه بدل object واحد الكل بيعدّل فيه.

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 230" role="img" aria-label="Gateway API roles">
<marker id="m073" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="20" y="80" width="160" height="64" rx="3"/><text class="vz-label" x="100" y="108.5" text-anchor="middle">GatewayClass</text><text class="vz-sub" x="100" y="126.5" text-anchor="middle">infra provider</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="270" y="80" width="160" height="64" rx="3"/><text class="vz-label" x="350" y="100" text-anchor="middle">Gateway</text><text class="vz-sub" x="350" y="118" text-anchor="middle">platform team</text><text class="vz-sub" x="350" y="136" text-anchor="middle">ports, TLS</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="180,112 267,112" marker-end="url(#m073)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="520" y="80" width="180" height="64" rx="3"/><text class="vz-label" x="610" y="100" text-anchor="middle">HTTPRoute</text><text class="vz-sub" x="610" y="118" text-anchor="middle">app team</text><text class="vz-sub" x="610" y="136" text-anchor="middle">paths, weights</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="520,112 433,112" marker-end="url(#m073)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="520" y="170" width="85" height="46" rx="3"/><text class="vz-label" x="562.5" y="198" text-anchor="middle">v1  90%</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="615" y="170" width="85" height="46" rx="3"/><text class="vz-label" x="657.5" y="198" text-anchor="middle">v2  10%</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="580,144 565,167" marker-end="url(#m073)"/></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="640,144 655,167" marker-end="url(#m073)"/></g>
</svg>
<ol class="mld-captions">
<li><b>GatewayClass</b>: مين اللي هينفذ (Envoy, Cilium, Istio, NGINX…).</li>
<li><b>Gateway</b>: فريق الـ platform بيفتح الـ ports ويحط الـ TLS.</li>
<li><b>HTTPRoute</b>: كل app team يكتب قواعده لوحده ويعلّقها على الـ Gateway.</li>
<li>والـ canary بقى سطر: <code>weight</code>. من غير annotations.</li>
</ol>
</div>

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata: { name: shop-gw, namespace: infra }
spec:
  gatewayClassName: envoy
  listeners:
    - name: http
      protocol: HTTP
      port: 80
      allowedRoutes:
        namespaces: { from: All }
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: shop-route, namespace: shop }
spec:
  parentRefs:
    - { name: shop-gw, namespace: infra }
  hostnames: [shop.example.com]
  rules:
    - matches:
        - path: { type: PathPrefix, value: /api }
      backendRefs:
        - { name: api-v1, port: 80, weight: 90 }
        - { name: api-v2, port: 80, weight: 10 }   # 10% canary
    - matches:
        - headers: [{ name: x-beta, value: "true" }]
      backendRefs:
        - { name: api-v2, port: 80 }
```

| | Ingress | Gateway API |
|---|---|---|
| الأدوار | object واحد للكل | class / gateway / routes |
| Canary و headers | annotations مختلفة لكل vendor | built-in |
| Protocols | HTTP(S) | HTTP, gRPC, TLS, TCP, UDP |
| الحالة | مستقر ومجمّد | بيتطور |

الـ CRDs بتتسطّب لوحدها، وموجودة في منهج الـ **CKA**. و **ReferenceGrant** بيسمح بالإشارة لـ namespace تاني.

<div class="mld-quiz" data-answer="0">
<p class="q">عملت Ingress سليم 100% على cluster جديد ومفيش حاجة بتفتح. أول سؤال؟</p>
<button>فيه Ingress controller متسطّب؟</button>
<button>الـ DNS؟</button>
<button>الـ TLS secret؟</button>
<p class="why"><code>kubectl get ingressclass</code>. فاضية = محدش بيقرا الـ Ingress بتاعك.</p>
</div>

## 4. مشاكل هتقابلك {#troubleshooting}

| الحالة | شوف | غالباً |
|---|---|---|
| Service مش راد | `get endpointslices -l kubernetes.io/service-name=<svc>` | selector مش مطابق للـ labels، أو Pods مش Ready |
| Connection refused | `describe svc` | `targetPort` غلط |
| الاسم مش موجود | `nslookup` من Pod | CoreDNS أو namespace غلط |
| Ingress مابيوزّعش | `describe ingress` + logs الـ controller | مفيش controller أو `ingressClassName` غلط |
| 502 / 504 | logs الـ controller | مفيش endpoints جاهزة |
| HTTPRoute مش متعلّق | `describe httproute` ← conditions | `allowedRoutes` أو `parentRefs` أو ReferenceGrant |

<div class="mld-term" data-title="service من غير endpoints" data-prompt="$">
<pre class="cmd">kubectl get endpointslices -l kubernetes.io/service-name=backend</pre>
<pre class="out">NAME            ADDRESSTYPE   PORTS     ENDPOINTS   AGE
backend-9x2lm   IPv4          &lt;unset&gt;   &lt;unset&gt;     5m</pre>
<pre class="cmd">kubectl get svc backend -o jsonpath='{.spec.selector}'</pre>
<pre class="out">{"app":"backend"}</pre>
<pre class="cmd">kubectl get pods --show-labels</pre>
<pre class="out">api-6d4f-2xkqz   1/1   Running   app=back-end</pre>
<pre class="note">app=back-end مش app=backend</pre>
</div>

```bash
# Test from inside the cluster
kubectl run curl --rm -it --image=curlimages/curl --restart=Never -- curl -sv http://backend.default
kubectl port-forward svc/backend 8080:80
```

## Exercises

??? question "1. عندك web-blue و web-green. الـ Service على blue. حوّل لـ green بأمر واحد."
    ```bash
    kubectl patch svc web -p '{"spec":{"selector":{"app":"web","version":"green"}}}'
    ```

??? question "2. الـ app بيشوف كل الـ requests جاية من IP الـ node. عايز IP العميل الحقيقي."
    `externalTrafficPolicy: Local`. العيب: الـ nodes اللي مافيهاش Pod مش هترد، فالـ LB health checks لازم تكون شغالة.

??? question "3. اكتب HTTPRoute بتبعت 5% لـ v2."
    ```yaml
    apiVersion: gateway.networking.k8s.io/v1
    kind: HTTPRoute
    metadata: { name: web }
    spec:
      parentRefs: [{ name: shop-gw }]
      rules:
        - backendRefs:
            - { name: web-v1, port: 80, weight: 95 }
            - { name: web-v2, port: 80, weight: 5 }
    ```

## Quick recap

- [x] ClusterIP ⊂ NodePort ⊂ LoadBalancer. و Headless للـ Pod IPs.
- [x] `port` بره، `targetPort` جوه.
- [x] مفيش endpoints؟ labels أو readiness.
- [x] Ingress محتاج controller. ingress-nginx اتقفل.
- [x] GatewayClass ← Gateway ← HTTPRoute.

## Resources

- [Service](https://kubernetes.io/docs/concepts/services-networking/service/) · [Ingress](https://kubernetes.io/docs/concepts/services-networking/ingress/) · [Gateway API](https://gateway-api.sigs.k8s.io/)
