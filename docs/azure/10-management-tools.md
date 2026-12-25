---
tags:
  - Azure
  - AZ-900
  - Cloud
---

# Management & Monitoring Tools

<span class="exam-tag">AZ-900 · Management & governance</span>

!!! abstract "الدرس ده في 30 ثانية"
    - Portal بالماوس · **Cloud Shell** terminal في المتصفح · **CLI** (`az`) · **PowerShell** (`Az`).
    - **Azure Arc** = تدير سيرفرات بره Azure كأنها جواه.
    - IaC: **ARM** (JSON) · **Bicep** (أسهل، وبيتحول لـ ARM) · Terraform.
    - **Advisor** ينصحك · **Service Health** يقولك Azure فيها مشكلة · **Monitor** يراقب بتاعك.

## 1. الأدوات

| | إمتى |
|---|---|
| **Portal** | تتعلم، مرة واحدة، dashboards |
| **Cloud Shell** | من أي جهاز، من غير تسطيب |
| **Azure CLI** | scripts بـ Bash و CI |
| **Azure PowerShell** | scripts بـ PowerShell، والنتيجة objects |
| **Mobile app** | تتابع من بره |
| **REST / SDK** | من كودك |
| **Copilot in Azure** | تسأل بالكلام |

=== "Azure CLI"

    ```bash
    az login
    az account set --subscription "<name-or-id>"
    az group create -n rg-demo -l westeurope
    az vm list -g rg-demo -o table
    ```

=== "PowerShell"

    ```powershell
    Connect-AzAccount
    Set-AzContext -Subscription "<name-or-id>"
    New-AzResourceGroup -Name rg-demo -Location westeurope
    Get-AzVM -ResourceGroupName rg-demo
    ```

**Cloud Shell**: Bash أو PowerShell، داخل لوحده بحسابك، وفيه `az` و kubectl و Terraform. بيقفل بعد **20 دقيقة** سكون. الـ `$HOME` بيتحفظ في Azure Files (5 GB)، أو session مؤقتة من غير storage.

(الـ module القديم **AzureRM** اتقفل 29 فبراير 2024.)

## 2. Azure Arc {#azure-arc}

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 250" role="img" aria-label="Azure Arc projects outside servers into Azure">
<marker id="m101" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="20" y="20" width="180" height="50" rx="3"/><text class="vz-label" x="110" y="50" text-anchor="middle">Servers in your office</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="20" y="95" width="180" height="50" rx="3"/><text class="vz-label" x="110" y="125" text-anchor="middle">VMs on AWS</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="20" y="170" width="180" height="50" rx="3"/><text class="vz-label" x="110" y="200" text-anchor="middle">K8s on Google Cloud</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="290" y="80" width="150" height="80" rx="3"/><text class="vz-label" x="365" y="116.5" text-anchor="middle">Azure Arc</text><text class="vz-sub" x="365" y="134.5" text-anchor="middle">agent</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="200,45 287,100" marker-end="url(#m101)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="200,120 287,120" marker-end="url(#m101)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="200,195 287,140" marker-end="url(#m101)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="530" y="20" width="170" height="200" rx="3"/><text class="vz-label" x="615" y="82.5" text-anchor="middle">Azure</text><text class="vz-sub" x="615" y="100.5" text-anchor="middle">Policy</text><text class="vz-sub" x="615" y="118.5" text-anchor="middle">RBAC + tags</text><text class="vz-sub" x="615" y="136.5" text-anchor="middle">Defender</text><text class="vz-sub" x="615" y="154.5" text-anchor="middle">Monitor</text><text class="vz-sub" x="615" y="172.5" text-anchor="middle">Update Manager</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="440,120 527,120" marker-end="url(#m101)"/></g>
</svg>
<ol class="mld-captions">
<li>سيرفراتك في كل حتة.</li>
<li>agent صغير على كل واحد.</li>
<li>ظهروا في Azure كأنهم resources عادية: نفس الـ policies والمراقبة والأمان. <b>من غير ما يتنقلوا</b>.</li>
</ol>
</div>

بيدعم servers و Kubernetes (GitOps) و SQL Server و VMware.

<div class="mld-quiz" data-answer="1">
<p class="q">عندك 30 Linux server في المكتب وعايز تطبّق عليهم Azure Policy. تستخدم؟</p>
<button>Azure Migrate</button>
<button>Azure Arc</button>
<button>VPN Gateway</button>
<p class="why">Migrate بينقلهم. Arc بيديرهم وهم في مكانهم.</p>
</div>

## 3. Infrastructure as code

نفس الـ storage account بالطريقتين:

=== "Bicep"

    ```bicep
    param storageName string
    param location string = resourceGroup().location

    resource sa 'Microsoft.Storage/storageAccounts@2023-05-01' = {
      name: storageName
      location: location
      sku: { name: 'Standard_LRS' }
      kind: 'StorageV2'
    }

    output blobEndpoint string = sa.properties.primaryEndpoints.blob
    ```

=== "ARM (JSON)"

    ```json
    {
      "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
      "contentVersion": "1.0.0.0",
      "parameters": {
        "storageName": { "type": "string" }
      },
      "resources": [
        {
          "type": "Microsoft.Storage/storageAccounts",
          "apiVersion": "2023-05-01",
          "name": "[parameters('storageName')]",
          "location": "[resourceGroup().location]",
          "sku": { "name": "Standard_LRS" },
          "kind": "StorageV2"
        }
      ],
      "outputs": {}
    }
    ```

- **Declarative** و **idempotent**: شغّله مرتين، نفس النتيجة.
- ARM بيعمل المستقل بالتوازي، ويتحقق قبل ما يبدأ.
- Bicep **بيتحوّل** لـ ARM. اكتب Bicep.

### جرّب قبل ما تنفذ: what-if {#bicep}

```bash
az deployment group what-if  -g rg-demo -f main.bicep -p storageName=stmolla001
az deployment group create   -g rg-demo -f main.bicep -p storageName=stmolla001
```

Terraform على Azure: provider اسمه `azurerm` — [كورس Terraform](../terraform/index.md).

## 4. مين يقولك إيه؟

| السؤال | الأداة |
|---|---|
| Azure نفسها واقعة في العالم؟ | **Azure status** |
| فيه مشكلة أو صيانة تأثر **عليّ**؟ | **Service Health** |
| الـ **VM دي بالذات** سليمة؟ | **Resource Health** |
| أوفّر أو أحسّن إزاي؟ | **Advisor** |
| الـ app بتاعي بطيء ليه؟ | **Azure Monitor** / Application Insights |

**Advisor** مجاني، و 5 أنواع: Reliability · Security · Performance · **Cost** · Operational excellence.

## 5. Azure Monitor

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 260" role="img" aria-label="Azure Monitor data flow">
<marker id="m102" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="80" width="150" height="90" rx="3"/><text class="vz-label" x="95" y="113" text-anchor="middle">Sources</text><text class="vz-sub" x="95" y="131" text-anchor="middle">apps, VMs,</text><text class="vz-sub" x="95" y="149" text-anchor="middle">containers, Arc</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="260" y="30" width="170" height="60" rx="3"/><text class="vz-label" x="345" y="56.5" text-anchor="middle">Metrics</text><text class="vz-sub" x="345" y="74.5" text-anchor="middle">numbers, 93 days</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="260" y="160" width="170" height="60" rx="3"/><text class="vz-label" x="345" y="186.5" text-anchor="middle">Logs</text><text class="vz-sub" x="345" y="204.5" text-anchor="middle">Log Analytics + KQL</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="170,110 257,60" marker-end="url(#m102)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="170,140 257,190" marker-end="url(#m102)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="520" y="30" width="180" height="60" rx="3"/><text class="vz-label" x="610" y="56.5" text-anchor="middle">Dashboards</text><text class="vz-sub" x="610" y="74.5" text-anchor="middle">insights, workbooks</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="430,60 517,60" marker-end="url(#m102)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="430,180 535,93" marker-end="url(#m102)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="520" y="160" width="180" height="60" rx="3"/><text class="vz-label" x="610" y="186.5" text-anchor="middle">Alerts</text><text class="vz-sub" x="610" y="204.5" text-anchor="middle">action group</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="430,75 530,157" marker-end="url(#m102)"/></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="430,195 517,195" marker-end="url(#m102)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="590" y="246" text-anchor="middle">email, SMS, webhook, runbook</text></g>
</svg>
<ol class="mld-captions">
<li>كل حاجة بتبعت telemetry.</li>
<li><b>Metrics</b> أرقام سريعة (CPU 80%). <b>Logs</b> تفاصيل تسألها بـ KQL.</li>
<li>تشوفهم في dashboards.</li>
<li>أو يصحّوك: <b>alert</b> ← action group.</li>
</ol>
</div>

| | |
|---|---|
| **Application Insights** | الـ app من جوه: requests و errors و tracing |
| **Activity log** | **مين** عمل أو مسح إيه (90 يوم) |
| **Log Analytics** | queries بـ KQL |

```kusto
// Top 10 machines by average CPU in the last hour
Perf
| where TimeGenerated > ago(1h) and CounterName == "% Processor Time"
| summarize AvgCPU = avg(CounterValue) by Computer
| top 10 by AvgCPU
```

<div class="mld-quiz" data-answer="1">
<p class="q">حد مسح VM امبارح بالليل. تعرف مين إزاي؟</p>
<button>Application Insights</button>
<button>Activity log</button>
<button>Resource Health</button>
<p class="why">كل عملية على الـ control plane متسجلة فيه باسم اللي عملها.</p>
</div>

## Exercises

??? question "1. عايز email لو Azure ناوية تعمل صيانة على الـ region بتاعتك."
    Service Health alert من نوع *planned maintenance* + action group.

??? question "2. حوّل resource group موجود لـ template."
    `az group export -n rg-demo > exported.json` وبعدين `az bicep decompile -f exported.json`. راجع النتيجة، مش بتطلع نضيفة.

## Quick recap

- [x] Portal · Cloud Shell (20 دقيقة) · CLI · PowerShell.
- [x] Arc = إدارة اللي بره.
- [x] Bicep ← ARM. و `what-if`.
- [x] Advisor ينصح · Service Health عن Azure · Monitor عن بتاعك.
- [x] Activity log = مين عمل إيه.

## Resources

- [Azure CLI](https://learn.microsoft.com/cli/azure/) · [Bicep](https://learn.microsoft.com/azure/azure-resource-manager/bicep/overview) · [Azure Arc](https://learn.microsoft.com/azure/azure-arc/overview) · [Azure Monitor](https://learn.microsoft.com/azure/azure-monitor/overview)
