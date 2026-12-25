---
tags:
  - Azure
  - AZ-900
  - Cloud
  - What's new
---

# What Changed vs. the Course

المصدر PDF لكورس AZ-900 (11 module, 212 slide) على نسخة قديمة من الامتحان. اتكتب من جديد على منهج **يوليو 2026** واتراجع على Microsoft Learn.

## 1. أسماء اتغيرت أو خدمات اتقفلت

| In the course | Now |
|---|---|
| Azure Active Directory / AAD Connect | **Microsoft Entra ID** / **Microsoft Entra Connect** (Sync & Cloud Sync) |
| Security Center | **Microsoft Defender for Cloud** (CSPM + workload protection) |
| Azure Sentinel | **Microsoft Sentinel** (moving into the Defender portal) |
| Windows Virtual Desktop | **Azure Virtual Desktop** |
| Azure Cognitive Services | **Foundry Tools** (via Azure AI services) |
| Azure Blueprints | **Retiring 31 Jan 2027** → Template Specs + Deployment Stacks |
| TCO Calculator | Deprecated → Azure Migrate business case + pricing calculator |
| Trust Center as the place for audit reports | **Service Trust Portal** for audit reports; Trust Center for overview |
| Online Services Terms | **Microsoft Product Terms** |
| DDoS Basic / Standard | DDoS **infrastructure protection** (free) / **IP Protection** / **Network Protection** |
| PostgreSQL "single server and hyperscale" | Single Server retired (Mar 2025) → **Flexible Server**; Hyperscale (Citus) → Cosmos DB for PostgreSQL |
| MySQL (implied Single Server) | Single Server retired (Sep 2024) → **Flexible Server** |
| IoT Central | Retiring (no new apps since Sep 2026; ends **20 Sep 2029**) |
| Azure Sphere | Retirement announced for **2031** |
| Managed vs unmanaged disks | Unmanaged disks retired (**30 Sep 2025**) |
| Function Apps "~10 min window", "per-second consumption" | Flex Consumption is the recommended plan; Consumption 5/10 min; others unbounded; Linux Consumption retiring 2028 |

## 2. معلومات اتصلحت

| Course said | Correct version |
|---|---|
| Queue Storage "maintains message order (FIFO)" | Queue Storage **does not guarantee FIFO**; use Service Bus for ordering |
| Virtual disks "SATA for OS and SCSI for data" | Managed disk **types** (Ultra, Premium SSD v2, Premium SSD, Standard SSD, Standard HDD) and roles (OS, data, temp) |
| Storage tiers: Hot, Cool, Archive | Added **Cold** tier (90-day minimum); Cool 30 days, Archive 180 days |
| "Redundancy across regions (3–6 copies)" | Full LRS / ZRS / GRS / GZRS / RA-* breakdown |
| Azure Firewall "IDPS", "up to 100 public IPs" | IDPS and TLS inspection are **Premium** SKU features; multiple public IPs supported |
| NSG default rules "can't be altered" | Can't be deleted, but **overridden** by higher-priority custom rules |
| Advisor category "High availability" | Now **Reliability** |
| Cloud Shell "needs storage account" | Persistent storage optional — **ephemeral sessions** need none |
| Logic Apps "90+ connectors" | **1,400+ connectors** |
| ExpressRoute "secured" | Private (not over the internet) but **not encrypted by default** |
| Region pairs as universal | Many newer regions have **no pair** and rely on availability zones |
| ARM template schema `2021-06-01` | Current schema `2019-04-01/deploymentTemplate.json` |
| AKS "scaling out a container to a separate ACI" | Virtual nodes (ACI) for burst — niche; main point: managed control plane |

## 3. زيادات

- **Concepts**: consumption، pricing models، serverless، use cases.
- **Compute**: scale sets، availability sets، Container Apps، ACR، Functions plans.
- **Network**: peering، Azure DNS، private endpoints، Bastion، NAT Gateway، وتغيير الـ default outbound في 2026.
- **Storage**: account types، redundancy، AzCopy، File Sync، Migrate، Data Box.
- **Databases**: مقارنة SQL، و Cosmos DB consistency.
- **Identity**: Domain Services، licences، passwordless، External ID، Zero Trust، mandatory MFA.
- **Security**: Defender for Cloud، Key Vault، confidential computing.
- **Governance**: roles و scopes، policy effects، Purview، Well-Architected.
- **Management**: Arc، Bicep، Log Analytics، Application Insights، Resource Health.
- **Cost و SLA**: reservations، savings plans، spot، composite SLA.
- **Data و AI**: Fabric، Foundry، Azure OpenAI، GitHub Actions + OIDC.
- **التطبيق**: diagrams متحركة، quizzes، labs بحلول CLI، cheat sheet، وامتحان صغير.
