---
tags:
  - Azure
  - AZ-900
  - Cloud
---

# IoT, Data, AI & DevOps Solutions

!!! abstract "الدرس ده في 30 ثانية"
    - مش objectives في AZ-900 الحالي، بس مهمة لأي حد رايح **MLOps**.
    - تدرّب model بنفسك؟ **Azure ML**. تبني app على LLM؟ **Microsoft Foundry**. API جاهز؟ **Foundry Tools**.
    - Analytics جديد؟ **Fabric**. بتحب Spark؟ **Databricks**.
    - أجهزة؟ **IoT Hub**.

## 1. Platform كاملة على Azure

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 290" role="img" aria-label="An ML platform on Azure">
<marker id="m131" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="15" y="30" width="130" height="60" rx="3"/><text class="vz-label" x="80" y="56.5" text-anchor="middle">IoT Hub</text><text class="vz-sub" x="80" y="74.5" text-anchor="middle">Event Hubs</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="15" y="170" width="130" height="60" rx="3"/><text class="vz-label" x="80" y="196.5" text-anchor="middle">Data Factory</text><text class="vz-sub" x="80" y="214.5" text-anchor="middle">batch</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="195" y="100" width="140" height="60" rx="3"/><text class="vz-label" x="265" y="126.5" text-anchor="middle">Data Lake</text><text class="vz-sub" x="265" y="144.5" text-anchor="middle">raw + clean</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="145,60 220,97" marker-end="url(#m131)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="145,200 220,163" marker-end="url(#m131)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="385" y="30" width="140" height="60" rx="3"/><text class="vz-label" x="455" y="56.5" text-anchor="middle">Databricks</text><text class="vz-sub" x="455" y="74.5" text-anchor="middle">Fabric</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="320,100 382,70" marker-end="url(#m131)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="385" y="170" width="140" height="60" rx="3"/><text class="vz-label" x="455" y="196.5" text-anchor="middle">Azure ML</text><text class="vz-sub" x="455" y="214.5" text-anchor="middle">train, registry</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="320,160 382,190" marker-end="url(#m131)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="575" y="170" width="130" height="60" rx="3"/><text class="vz-label" x="640" y="196.5" text-anchor="middle">Endpoint</text><text class="vz-sub" x="640" y="214.5" text-anchor="middle">or AKS</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="525,200 572,200" marker-end="url(#m131)"/></g>
<g data-only="5"><polyline class="vz-arrow-accent vz-dash" points="640,170 640,130 455,130 455,167" marker-end="url(#m131)"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="550" y="122" text-anchor="middle">monitor, retrain</text></g>
</svg>
<ol class="mld-captions">
<li>الداتا جاية streaming من أجهزة، أو batch من أنظمة.</li>
<li>بتتجمع في <b>Data Lake</b>.</li>
<li>تتنضف وتتحلل في Databricks أو Fabric، ويتدرّب عليها model في <b>Azure ML</b>.</li>
<li>الـ model يتنشر endpoint.</li>
<li>وتراقبه وتدرّبه تاني. ده الـ MLOps.</li>
</ol>
</div>

## 2. AI

| الخدمة | لإيه |
|---|---|
| **Azure Machine Learning** | notebooks, AutoML, training, registry, endpoints, pipelines |
| **Microsoft Foundry** (كان Azure AI Foundry / Studio) | تبني apps و agents على GPT و open models، مع evaluation |
| **Foundry Tools** (كان Cognitive Services / Azure AI services) | APIs جاهزة: Vision, Speech, Language, Translator, Document Intelligence, Content Safety |
| **Azure OpenAI in Foundry** | GPT بأمان وشبكة Azure |
| **Azure AI Bot Service** | bots لـ Teams والمواقع |

<div class="mld-quiz" data-answer="1">
<p class="q">عايز تستخرج أرقام من فواتير مصوّرة، ومفيش وقت تدرّب model.</p>
<button>Azure ML</button>
<button>Foundry Tools: Document Intelligence</button>
<button>Databricks</button>
<p class="why">مشكلة محلولة بـ API جاهز. درّب بنفسك لما الجاهز مايكفيش.</p>
</div>

## 3. Data و analytics

| الخدمة | |
|---|---|
| **Microsoft Fabric** | SaaS واحد: OneLake و Spark و warehouse و Power BI. اتجاه Microsoft |
| **Azure Databricks** | Spark lakehouse + MLflow |
| **Synapse Analytics** | warehouse + Spark (لسه مدعوم) |
| **HDInsight** | clusters مفتوحة المصدر: Hadoop و Kafka و HBase |
| **Data Factory** | ETL / ELT |
| **Data Explorer** | logs ضخمة بـ KQL |
| **Event Hubs** / **Stream Analytics** | streaming |

(HDInsight on AKS اتقفل يناير 2025.)

## 4. IoT

| | |
|---|---|
| **IoT Hub** | كلام **في الاتجاهين** مع ملايين الأجهزة |
| **Device Provisioning Service** | تسجيل الأجهزة أوتوماتيك |
| **IoT Operations** | على الـ edge فوق Kubernetes + Arc |
| **Digital Twins** | نموذج رقمي لمبنى أو مصنع |

!!! warning "بيتقفلوا"
    **IoT Central**: مفيش apps جديدة، وبيقف **20 سبتمبر 2029**. و **Azure Sphere** في **2031**.

## 5. DevOps

| | |
|---|---|
| **Azure DevOps** | Boards · Repos · Pipelines · Test Plans · Artifacts |
| **GitHub Actions** | CI/CD، ودخول Azure بـ **OIDC** من غير secret |
| **DevTest Labs** | VMs تجربة بحدود و auto-shutdown |
| **Deployment Environments** | المطور يعمل بيئة من template جاهز |
| **Load Testing** | JMeter / Locust managed |

```yaml
# GitHub Actions: deploy Bicep with OIDC (no stored secrets)
permissions:
  id-token: write
  contents: read
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: azure/login@v2
        with:
          client-id: ${{ secrets.AZURE_CLIENT_ID }}
          tenant-id: ${{ secrets.AZURE_TENANT_ID }}
          subscription-id: ${{ secrets.AZURE_SUBSCRIPTION_ID }}
      - run: az deployment group create -g rg-demo -f infra/main.bicep
```

لاحظ `id-token: write`: من غيرها الـ OIDC مش هيشتغل. وده أول error هيقابلك.

<div class="mld-quiz" data-answer="1">
<p class="q">ليه OIDC أحسن من client secret في الـ pipeline؟</p>
<button>أسرع</button>
<button>مفيش secret متخزن يتسرق أو ينتهي</button>
<button>مجاني</button>
<p class="why">GitHub بيدي token قصير العمر، و Azure بتثق فيه لـ repo و branch معينين بس.</p>
</div>

## Quick recap

- [x] Azure ML تدرّب · Foundry تبني على LLM · Foundry Tools جاهز.
- [x] Fabric الاتجاه الجديد، و Databricks لـ Spark.
- [x] IoT Hub في الاتجاهين.
- [x] GitHub Actions + OIDC.

## Resources

- [Azure Machine Learning](https://learn.microsoft.com/azure/machine-learning/overview-what-is-azure-machine-learning) · [Microsoft Foundry](https://learn.microsoft.com/azure/ai-foundry/) · [Microsoft Fabric](https://learn.microsoft.com/fabric/fundamentals/microsoft-fabric-overview)
