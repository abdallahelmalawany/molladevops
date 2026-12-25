---
tags:
  - Azure
  - AZ-900
  - Cloud
  - Hands-on labs
---

# Hands-on Labs

!!! abstract "قبل ما تبدأ"
    - free account أو sandbox، ومن **Cloud Shell (Bash)**.
    - حاول الأول وبعدين افتح الحل.
    - **امسح الـ resource group في الآخر.** أمر واحد بيمسح كله.

```bash
# Common variables for all labs
RG=rg-az900-lab
LOC=westeurope
az group create -n $RG -l $LOC
```

## Lab 1 — الـ hierarchy

1. الـ tenant ID والـ subscription الحالية.
2. الـ management groups (لو عندك صلاحية).
3. RG عليه tags: `Env=Lab` و `Owner=<you>`.

??? success "الحل"

    ```bash
    az account show --query "{tenant:tenantId, sub:name, id:id}" -o table
    az account list -o table
    az account management-group list -o table
    az group create -n $RG -l $LOC --tags Env=Lab Owner=abdallah
    ```

## Lab 2 — Linux VM

1. VNet `10.10.0.0/16` و subnet `10.10.1.0/24`.
2. Ubuntu VM بـ SSH key.
3. افتح 80، وسطّب nginx من غير ما تدخل (Run Command).
4. افتحها من المتصفح. وبعدين **deallocate** وشوف إيه لسه بيتحاسب.

??? success "الحل"

    ```bash
    az network vnet create -g $RG -n vnet-lab --address-prefixes 10.10.0.0/16 \
      --subnet-name snet-web --subnet-prefixes 10.10.1.0/24

    az vm create -g $RG -n vm-web --image Ubuntu2404 --size Standard_B1s \
      --vnet-name vnet-lab --subnet snet-web \
      --admin-username azureuser --generate-ssh-keys --public-ip-sku Standard

    az vm open-port -g $RG -n vm-web --port 80 --priority 1010
    az vm run-command invoke -g $RG -n vm-web --command-id RunShellScript \
      --scripts "sudo apt-get update && sudo apt-get install -y nginx"

    az vm show -d -g $RG -n vm-web --query publicIps -o tsv
    az vm deallocate -g $RG -n vm-web      # compute billing stops; disk + public IP still billed
    ```

## Lab 3 — Storage

1. GPv2 بـ **ZRS**.
2. container، ارفع ملف، خليه **Cool** ثم **Archive**.
3. lifecycle rule: Cool بعد 30 يوم.
4. حوّل لـ **GZRS**.

??? success "الحل"

    ```bash
    SA=stlab$RANDOM
    az storage account create -g $RG -n $SA -l $LOC --sku Standard_ZRS --kind StorageV2
    az storage container create --account-name $SA -n docs --auth-mode login
    echo "hello azure" > hello.txt
    az storage blob upload --account-name $SA -c docs -f hello.txt -n hello.txt --auth-mode login
    az storage blob set-tier --account-name $SA -c docs -n hello.txt --tier Cool --auth-mode login
    az storage blob set-tier --account-name $SA -c docs -n hello.txt --tier Archive --auth-mode login

    cat > policy.json <<'EOF'
    {"rules":[{"enabled":true,"name":"to-cool","type":"Lifecycle",
      "definition":{"filters":{"blobTypes":["blockBlob"]},
      "actions":{"baseBlob":{"tierToCool":{"daysAfterModificationGreaterThan":30}}}}}]}
    EOF
    az storage account management-policy create -g $RG --account-name $SA --policy @policy.json
    az storage account update -g $RG -n $SA --sku Standard_GZRS
    ```

    `--auth-mode login` محتاج role على الداتا نفسها، زي *Storage Blob Data Contributor*. الـ Owner لوحده مش كفاية!

    خد بالك: الـ blob اللي في **Archive** ممكن يمنع التحويل، لأن Archive مش مدعوم مع GZRS. امسحه الأول.

## Lab 4 — App Service

1. plan (B1 Linux) و web app.
2. ارفع app بـ `az webapp up`.
3. HTTPS only، و 2 instances.

??? success "الحل"

    ```bash
    az appservice plan create -g $RG -n plan-lab --is-linux --sku B1
    az webapp create -g $RG -p plan-lab -n web-lab-$RANDOM --runtime "PYTHON:3.12"
    # or from a folder containing an app:
    # az webapp up -g $RG -n <unique-name> --runtime "PYTHON:3.12" --sku B1
    az webapp update -g $RG -n <app-name> --https-only true
    az appservice plan update -g $RG -n plan-lab --number-of-workers 2
    ```

## Lab 5 — Governance

1. حد تاني **Reader** على الـ RG.
2. lock من نوع **CanNotDelete**، وجرّب تمسح.
3. policy **Allowed locations** = `westeurope` بس، وجرّب تعمل حاجة في `eastus`.
4. شيل الـ lock.

??? success "الحل"

    ```bash
    RG_ID=$(az group show -n $RG --query id -o tsv)
    az role assignment create --assignee user@contoso.com --role Reader --scope $RG_ID

    az lock create -n keep -g $RG --lock-type CanNotDelete
    az group delete -n $RG --yes            # fails while the lock exists

    POLICY=$(az policy definition list --query "[?displayName=='Allowed locations'].name" -o tsv)
    az policy assignment create -n allowed-loc --policy $POLICY --scope $RG_ID \
      --params '{"listOfAllowedLocations":{"value":["westeurope"]}}'
    az storage account create -g $RG -n stdeny$RANDOM -l eastus   # denied by policy

    az lock delete -n keep -g $RG
    ```

    الـ policy ممكن تاخد لحد نص ساعة علشان تشتغل.

## Lab 6 — Key Vault

1. Key Vault بـ RBAC.
2. ادي نفسك *Key Vault Secrets Officer*، وخزّن secret واقراه.

??? success "الحل"

    ```bash
    KV=kv-lab-$RANDOM
    az keyvault create -g $RG -n $KV --enable-rbac-authorization true
    ME=$(az ad signed-in-user show --query id -o tsv)
    az role assignment create --assignee $ME --role "Key Vault Secrets Officer" \
      --scope $(az keyvault show -n $KV --query id -o tsv)
    az keyvault secret set --vault-name $KV -n DbPassword --value 'S3cr3t!'
    az keyvault secret show --vault-name $KV -n DbPassword --query value -o tsv
    ```

    جالك `Forbidden` مع إنك Owner؟ طبيعي: الـ role assignment بياخد دقيقة أو اتنين.

## Lab 7 — Monitoring

1. budget بـ 10 مع alert عند 80%.
2. alert لو CPU فوق 80%.
3. شوف Advisor و Service Health.

??? success "الحل"

    ```bash
    az monitor action-group create -g $RG -n ag-email --short-name email \
      --action email me abdallah@example.com
    VM_ID=$(az vm show -g $RG -n vm-web --query id -o tsv)
    az monitor metrics alert create -g $RG -n cpu-high --scopes $VM_ID \
      --condition "avg Percentage CPU > 80" --window-size 5m --evaluation-frequency 1m \
      --action ag-email
    az advisor recommendation list -o table
    ```

## Lab 8 — Bicep

نفس الـ storage account بتاع [Bicep](10-management-tools.md#bicep): `what-if` الأول، وبعدين `create`. غيّر الـ SKU وشغّل `what-if` تاني واقرا الفرق.

## التنضيف

```bash
az group delete -n $RG --yes --no-wait
```
