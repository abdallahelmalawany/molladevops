---
tags:
  - Kubernetes
  - CKA
  - Hands-on labs
---

# Hands-on Labs & Capstones

!!! abstract "إزاي تذاكر بيها"
    - **kind** لـ labs 1 و 2 و 4–7 · **kubeadm** لـ lab 8 · **EKS** لـ lab 3 والـ capstones · GPU لـ lab 9.
    - حط timer: كل lab من دول في الـ CKA المفروض ياخد **7 دقايق**.
    - حاول الأول، وبعدين افتح الحل.

## Lab 1 — Deploy و expose و scale و rollback

1. namespace اسمه `lab1`.
2. Deployment اسمه `web` بـ `nginx:1.27` و 3 replicas.
3. ClusterIP Service على 80.
4. شوف الـ Pods والـ logs.
5. كبّر لـ 5.
6. حدّث لـ `nginx:1.28` وراقب.
7. ارجع، واتأكد من الـ image.

??? success "الحل"

    ```bash
    kubectl create ns lab1
    kubectl -n lab1 create deployment web --image=nginx:1.27 --replicas=3
    kubectl -n lab1 expose deployment web --port=80
    kubectl -n lab1 get pods -o wide && kubectl -n lab1 logs deploy/web
    kubectl -n lab1 scale deployment web --replicas=5
    kubectl -n lab1 set image deployment/web nginx=nginx:1.28
    kubectl -n lab1 rollout status deployment/web
    kubectl -n lab1 rollout undo deployment/web
    kubectl -n lab1 get deploy web -o jsonpath='{.spec.template.spec.containers[0].image}'
    ```

## Lab 2 — Ingress و Gateway API و NetworkPolicy

1. apps اسمهم `blue` و `green` (Deployment + Service).
2. Traefik + Ingress بيوزّع `/blue` و `/green`.
3. Envoy Gateway + HTTPRoute، وجرّب 90/10.
4. اختبر من بره.
5. default-deny، وبعدين اسمح للـ gateway بس (محتاج Calico أو Cilium).

??? success "الحل"

    ```bash
    for c in blue green; do
      kubectl create deployment $c --image=hashicorp/http-echo -- /http-echo -text=$c -listen=:8080
      kubectl expose deployment $c --port=80 --target-port=8080
    done
    kubectl create ingress colors --class=traefik \
      --rule="/blue*=blue:80" --rule="/green*=green:80"
    ```

    ```yaml
    apiVersion: gateway.networking.k8s.io/v1
    kind: HTTPRoute
    metadata: { name: colors }
    spec:
      parentRefs: [{ name: eg, namespace: envoy-gateway-system }]
      rules:
        - backendRefs:
            - { name: blue, port: 80, weight: 90 }
            - { name: green, port: 80, weight: 10 }
    ```

## Lab 3 — Storage على EBS

1. `aws-ebs-csi-driver` بـ Pod Identity.
2. StorageClass: gp3 و `WaitForFirstConsumer`.
3. PVC و Pod يكتب `/data/test.txt`.
4. امسح الـ Pod، اعمله تاني، واقرا الملف.

??? success "الحل"
    الـ YAML في [Storage](11-storage.md#dynamic)، وبعدين:

    ```bash
    kubectl exec writer -- cat /data/test.txt
    kubectl delete pod writer && kubectl apply -f pod.yaml
    kubectl exec writer -- cat /data/test.txt     # still "hello"
    ```

## Lab 4 — Scheduling

1. label `disktype=ssd` على 2 nodes، و Pod بـ `nodeSelector`.
2. taint `dedicated=true:NoSchedule` على التالتة، و Pod بـ toleration **و** affinity.
3. Deployment بـ 3 replicas ومفيش اتنين على نفس الـ node.

??? success "الحل"

    ```bash
    kubectl label nodes kind-worker kind-worker2 disktype=ssd
    kubectl taint nodes kind-worker3 dedicated=true:NoSchedule
    kubectl label nodes kind-worker3 dedicated=true
    ```

    ```yaml
    spec:
      tolerations:
        - { key: dedicated, operator: Equal, value: "true", effect: NoSchedule }
      affinity:
        nodeAffinity:
          requiredDuringSchedulingIgnoredDuringExecution:
            nodeSelectorTerms:
              - matchExpressions:
                  - { key: dedicated, operator: In, values: ["true"] }
    ```

## Lab 5 — RBAC

1. certificate لـ user اسمه `bob` (CSR API).
2. Role: `get,list` على Pods في `team-a` بس.
3. أثبت إن bob مايقدرش يقرا Secrets.

??? success "الحل"

    ```bash
    kubectl create role pod-reader --verb=get,list --resource=pods -n team-a
    kubectl create rolebinding bob-pods --role=pod-reader --user=bob -n team-a
    kubectl auth can-i list pods --as=bob -n team-a       # yes
    kubectl auth can-i get secrets --as=bob -n team-a     # no
    ```

## Lab 6 — Hardening

1. Deployment شغال root.
2. زوّد: `runAsNonRoot`, drop ALL, `readOnlyRootFilesystem`, seccomp.
3. الـ namespace عليه `enforce=restricted`.
4. default-deny + DNS + المطلوب.
5. الـ app لسه شغال؟

??? success "الحل"
    ```yaml
    apiVersion: apps/v1
    kind: Deployment
    metadata: { name: web }
    spec:
      replicas: 1
      selector: { matchLabels: { app: web } }
      template:
        metadata: { labels: { app: web } }
        spec:
          securityContext:
            runAsNonRoot: true
            seccompProfile: { type: RuntimeDefault }
          containers:
            - name: web
              image: nginxinc/nginx-unprivileged:1.27
              ports: [{ containerPort: 8080 }]
              securityContext:
                allowPrivilegeEscalation: false
                readOnlyRootFilesystem: true
                capabilities: { drop: ["ALL"] }
              volumeMounts: [{ name: tmp, mountPath: /tmp }]
          volumes: [{ name: tmp, emptyDir: {} }]
    ```

## Lab 7 — صلّح اللي مكسور

اكسرها بنفسك، وصلّحها، واكتب: عرض ← سبب ← حل.

1. `ImagePullBackOff`: tag غلط.
2. Service من غير endpoints: selector غلط.
3. Rollout واقف: readiness غلط.
4. Node `NotReady`: `systemctl stop kubelet`.

??? success "أوامر تكسر بيها"
    ```bash
    kubectl set image deployment/web nginx=nginx:does-not-exist
    kubectl patch svc web -p '{"spec":{"selector":{"app":"wrong"}}}'
    kubectl patch deploy web --type=json -p='[{"op":"add","path":"/spec/template/spec/containers/0/readinessProbe","value":{"httpGet":{"path":"/nope","port":80}}}]'
    ```

## Lab 8 — Maintenance (kubeadm)

1. etcd snapshot واتأكد منه.
2. امسح Deployment، اعمل restore، رجع؟
3. drain لـ worker وعليه PDB.
4. upgrade لـ minor واحد.
5. شوف الـ certificates بتخلص إمتى.

الأوامر في [Maintenance](17-maintenance.md).

## Lab 9 — GPU

1. GPU Operator.
2. `nvidia-smi` في Pod.
3. time-slicing بـ 4، و 4 Pods على كارت.
4. (A100/H100) `nvidia.com/mig.config=all-2g.10gb`، ولازم تشوف 3 أجزاء.
5. **تحدي**: كارتين حقيقيين + time-slicing 4 = كام Pod؟ جرّب وأثبت إنهم 8.

---

## Capstone 1 — WordPress + MySQL على EKS

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 240" role="img" aria-label="Capstone 1 architecture">
<marker id="m201" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="20" y="80" width="130" height="60" rx="3"/><text class="vz-label" x="85" y="106.5" text-anchor="middle">ALB</text><text class="vz-sub" x="85" y="124.5" text-anchor="middle">Gateway / Ingress</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="220" y="80" width="150" height="60" rx="3"/><text class="vz-label" x="295" y="106.5" text-anchor="middle">WordPress</text><text class="vz-sub" x="295" y="124.5" text-anchor="middle">Deployment, HPA, PDB</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="150,110 217,110" marker-end="url(#m201)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="460" y="80" width="130" height="60" rx="3"/><text class="vz-label" x="525" y="106.5" text-anchor="middle">mysql-0</text><text class="vz-sub" x="525" y="124.5" text-anchor="middle">StatefulSet</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="370,110 457,110" marker-end="url(#m201)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="460" y="175" width="130" height="46" rx="3"/><text class="vz-label" x="525" y="203" text-anchor="middle">EBS PVC</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="525,140 525,172" marker-end="url(#m201)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="220" y="175" width="150" height="46" rx="3"/><text class="vz-label" x="295" y="203" text-anchor="middle">EFS wp-content</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="295,140 295,172" marker-end="url(#m201)"/></g>
</svg>
<ol class="mld-captions">
<li>الدخول من ALB واحد.</li>
<li>WordPress stateless: Deployment بكذا نسخة.</li>
<li>MySQL ليه هوية و disk: StatefulSet + headless Service.</li>
<li>الداتا على EBS، والصور المرفوعة على EFS علشان كل النسخ تشوفها.</li>
</ol>
</div>

1. Secrets للـ MySQL root ولـ WordPress.
2. MySQL StatefulSet + `volumeClaimTemplates`.
3. WordPress Deployment بيكلم `mysql-0.mysql`.
4. الدخول: Gateway API أو Ingress.
5. requests, limits, probes, PDB, HPA.
6. امسح كل الـ Pods. الموقع والمقالات لسه موجودين؟

## Capstone 2 — MongoDB + Mongo Express

1. Secret للـ root.
2. MongoDB StatefulSet + PVC + headless Service.
3. Mongo Express بياخد الـ credentials من الـ Secret.
4. افتحه من المتصفح، واقفله بـ NetworkPolicy.
5. اعمل collection، امسح الـ Pod، لسه موجودة؟

!!! tip "خليه حقيقي"
    حط أي واحد فيهم في Git: Kustomize base + overlays، و Argo CD `Application`. ده بالظبط شكل الشغل، ويتحط في الـ CV.
