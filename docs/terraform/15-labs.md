---
tags:
  - Terraform
  - Terraform Associate
  - Labs
---

# Hands-on Labs & Projects

!!! abstract "إزاي تذاكر بيها"
    - حاول **الأول**، وبعدين افتح الحل. اللي بيقرا الحل على طول بينساه بكرة.
    - Lab 0 **من غير cloud ومن غير فلوس**. ابدأ بيه.
    - الباقي على AWS: استخدم sandbox account، و **`terraform destroy` في الآخر**.

!!! warning "فلوس حقيقية"
    الـ NAT gateway والـ ALB والـ RDS بيتحاسبوا بالساعة حتى لو محدش استخدمهم. حط billing alarm قبل ما تبدأ.

## Lab 0 — كل الأساسيات من غير AWS

1. اعمل `terraform_data` بـ `for_each` على `["dev", "prod", "lab"]`، والـ `input` يبقى `"app-<name>"`.
2. زوّد variable اسمها `owner` بـ validation: مش فاضية.
3. output فيه map: الاسم ← الـ output.
4. اعمل apply، وبعدين شيل `dev`. اقرا الـ plan قبل ما توافق.
5. غيّر اسم الـ resource من `app` لـ `service` من غير ما حاجة تتمسح.
6. خلّي Terraform ينسى الكل من غير ما يمسحهم.

??? success "الحل"
    ```hcl
    variable "names" {
      type    = list(string)
      default = ["dev", "prod", "lab"]
    }

    variable "owner" {
      type = string
      validation {
        condition     = length(trimspace(var.owner)) > 0
        error_message = "owner must not be empty."
      }
    }

    resource "terraform_data" "app" {
      for_each = toset(var.names)
      input    = "app-${each.key}"
    }

    output "apps" {
      value = { for name, r in terraform_data.app : name => r.output }
    }
    ```
    ```bash
    terraform init
    terraform apply -var owner=ali
    terraform apply -var owner=ali -var 'names=["prod","lab"]'   # 1 to destroy
    ```
    خطوة 5: غيّر الاسم في الكود (والـ output) وزوّد:
    ```hcl
    moved {
      from = terraform_data.app
      to   = terraform_data.service
    }
    ```
    خطوة 6: امسح الـ resource والـ output والـ `moved`، وحط:
    ```hcl
    removed {
      from = terraform_data.service
      lifecycle {
        destroy = false
      }
    }
    ```

## Lab 1 — VPC و subnet و EC2

1. IAM user أو SSO profile يقدر يدير EC2 و VPC، واستخدمه كـ profile في الـ provider.
2. VPC جديدة و public subnet (أي CIDR سليم).
3. `t3.micro` عليها tag `Name = "lab_instance"` و **public IP**.
4. اتأكد إنها جوه الـ subnet الجديدة.
5. امسح كله.

??? tip "تلميح"
    الـ subnet مش "public" لمجرد اسمها. محتاجة **internet gateway** + route table فيها `0.0.0.0/0` + association.

??? success "الحل"

    ```hcl
    provider "aws" {
      region  = "us-east-1"
      profile = "lab"
    }

    resource "aws_vpc" "lab" {
      cidr_block = "10.10.0.0/16"
    }

    resource "aws_internet_gateway" "lab" {
      vpc_id = aws_vpc.lab.id
    }

    resource "aws_subnet" "public" {
      vpc_id                  = aws_vpc.lab.id
      cidr_block              = "10.10.1.0/24"
      map_public_ip_on_launch = true
    }

    resource "aws_route_table" "public" {
      vpc_id = aws_vpc.lab.id
      route {
        cidr_block = "0.0.0.0/0"
        gateway_id = aws_internet_gateway.lab.id
      }
    }

    resource "aws_route_table_association" "public" {
      subnet_id      = aws_subnet.public.id
      route_table_id = aws_route_table.public.id
    }

    data "aws_ami" "al2023" {
      most_recent = true
      owners      = ["amazon"]
      filter {
        name   = "name"
        values = ["al2023-ami-*-x86_64"]
      }
    }

    resource "aws_instance" "lab" {
      ami                         = data.aws_ami.al2023.id
      instance_type               = "t3.micro"
      subnet_id                   = aws_subnet.public.id
      associate_public_ip_address = true
      tags                        = { Name = "lab_instance" }
    }
    ```

    ```bash
    terraform init && terraform apply
    terraform destroy
    ```

## Lab 2 — IAM user و NAT gateway و outputs

1. IAM user اسمه `lab_user`.
2. Elastic IP، و NAT gateway بتستخدمها.
3. اطبع: الـ EIP، والـ user ARN، والـ NAT gateway ID.
4. امسح كله.

??? success "الحل"

    ```hcl
    resource "aws_iam_user" "lab" {
      name = "lab_user"
    }

    resource "aws_eip" "nat" {
      domain = "vpc" # not "vpc = true" (deprecated)
    }

    resource "aws_nat_gateway" "this" {
      allocation_id = aws_eip.nat.id
      subnet_id     = aws_subnet.public.id # from Lab 1
    }

    output "eip_public_ip" { value = aws_eip.nat.public_ip }
    output "user_arn" { value = aws_iam_user.lab.arn }
    output "nat_gateway_id" { value = aws_nat_gateway.this.id }
    ```

## Lab 3 — targeting و refresh-only و versions

1. S3 bucket باسم unique، private، tag `Name = "terraform_bucket"`.
2. security group يقبل inbound من `192.168.120.0/24`.
3. الكود يشتغل على Terraform **1.12.x** بس.
4. غيّر الـ tag **من الـ console** لـ `terraform_test`، وبعدين اقبل التغيير في الـ state **للـ bucket بس**.
5. امسح الـ security group **بس**.
6. امسح كله.

??? success "الحل"

    ```hcl
    terraform {
      required_version = "~> 1.12.0" # >= 1.12.0, < 1.13.0
      required_providers {
        aws = { source = "hashicorp/aws", version = "~> 6.0" }
      }
    }

    resource "aws_s3_bucket" "lab" {
      bucket = "lab-bucket-${random_id.suffix.hex}"
      tags   = { Name = "terraform_bucket" }
    }

    resource "random_id" "suffix" {
      byte_length = 4
    }

    resource "aws_s3_bucket_public_access_block" "lab" { # private access
      bucket                  = aws_s3_bucket.lab.id
      block_public_acls       = true
      block_public_policy     = true
      ignore_public_acls      = true
      restrict_public_buckets = true
    }

    resource "aws_security_group" "lab" {
      name = "lab-sg"
      ingress {
        from_port   = 0
        to_port     = 0
        protocol    = "-1"
        cidr_blocks = ["192.168.120.0/24"]
      }
    }
    ```

    ```bash
    terraform apply -refresh-only -target=aws_s3_bucket.lab   # step 4
    terraform destroy -target=aws_security_group.lab         # step 5
    terraform state list                                      # bucket still there
    terraform destroy                                         # step 6
    ```

    بعد خطوة 4 الكود لسه بيقول `terraform_bucket`، فأول `apply` عادي هيرجّعه. عدّل الكود لو عايز التغيير يفضل.

## Lab 4 — Provisioners

1. EC2 وتسطّب عليه Apache (`httpd`) بـ **remote-exec**.
2. سجّل الـ private IP في ملف عندك بـ **local-exec**.
3. امسح كله **من غير ما يسألك**.

??? success "الحل"

    ```hcl
    resource "aws_instance" "web" {
      ami                    = data.aws_ami.al2023.id
      instance_type          = "t3.micro"
      key_name               = "lab-key"
      vpc_security_group_ids = [aws_security_group.ssh_http.id]

      connection {
        type        = "ssh"
        user        = "ec2-user"
        private_key = file("~/.ssh/lab-key.pem")
        host        = self.public_ip
      }

      provisioner "remote-exec" {
        inline = [
          "sudo dnf install -y httpd",
          "sudo systemctl enable --now httpd",
        ]
      }

      provisioner "local-exec" {
        command = "echo ${self.private_ip} >> private_ips.txt"
      }
    }
    ```

    ```bash
    terraform destroy -auto-approve
    ```

    في الشغل الحقيقي: `user_data` بدل `remote-exec`.

## Lab 5 — Multi-region و import و replace

1. سيرفر في `us-east-1` وسيرفر في `us-west-1`.
2. من الـ console: سيرفر بإيدك في `us-east-1` عليه tag `manually_created`.
3. دخّله تحت إدارة Terraform.
4. اعرض كل اللي متدار **من الـ terminal** من غير ما تفتح ملف الـ state.
5. حد سطّب برنامج غلط على سيرفر. رجّعه نضيف.
6. امسح كله.

??? tip "تلميح"
    الـ AMI ID مختلف في كل region. محتاج data source لكل واحدة.

??? success "الحل"

    ```hcl
    provider "aws" { region = "us-east-1" }
    provider "aws" {
      alias  = "west"
      region = "us-west-1"
    }

    resource "aws_instance" "east" {
      ami           = data.aws_ami.al2023.id
      instance_type = "t3.micro"
    }

    data "aws_ami" "al2023_west" {
      provider    = aws.west
      most_recent = true
      owners      = ["amazon"]
      filter {
        name   = "name"
        values = ["al2023-ami-*-x86_64"]
      }
    }

    resource "aws_instance" "west" {
      provider      = aws.west
      ami           = data.aws_ami.al2023_west.id # AMI IDs are per region
      instance_type = "t3.micro"
    }

    import {
      to = aws_instance.manual
      id = "i-0123456789abcdef0" # ID of the console-created instance
    }
    ```

    ```bash
    terraform plan -generate-config-out=manual.tf   # step 3: generate the resource block
    terraform apply
    terraform state list                            # step 4
    terraform apply -replace="aws_instance.east"    # step 5 (not taint)
    terraform destroy                               # step 6
    ```

## Lab 6 — Workspaces

1. 3 workspaces: `dev`, `staging`, `prod`.
2. الـ instance type حسب الـ workspace: `t3.micro`، `t3.medium`، `t3.large`.
3. apply في كل واحد، وبعدين امسح الكل.

??? success "الحل"

    ```hcl
    locals {
      types = {
        dev     = "t3.micro"
        staging = "t3.medium"
        prod    = "t3.large"
      }
    }

    resource "aws_instance" "app" {
      ami           = data.aws_ami.al2023.id
      instance_type = lookup(local.types, terraform.workspace, "t3.micro")
      tags          = { Name = "app-${terraform.workspace}" }
    }
    ```

    ```bash
    for ws in dev staging prod; do
      terraform workspace new $ws
      terraform apply -auto-approve
    done
    for ws in dev staging prod; do
      terraform workspace select $ws
      terraform destroy -auto-approve
    done
    terraform workspace select default
    ```

## Lab 7 — Remote state بـ S3 lock

1. bucket للـ state (versioned و encrypted) من **project منفصل**.
2. ظبّط الـ `s3` backend بـ `use_lockfile = true` وانقل الـ state.
3. شغّل `state pull`، وراقب ملف الـ `.tflock` يظهر وقت الـ apply ويختفي.

??? question "ليه الـ bucket من project منفصل؟"
    لأنه مايقدرش يخزن الـ state بتاعه جوه نفسه قبل ما يتعمل. ولو كان جوه نفس الـ project، `destroy` كان هيحاول يمسح الـ bucket اللي فيه الـ state!

??? success "الحل"

    ```hcl
    terraform {
      backend "s3" {
        bucket       = "abdallah-tf-state-lab"
        key          = "labs/lab7.tfstate"
        region       = "us-east-1"
        encrypt      = true
        use_lockfile = true
      }
    }
    ```

    ```bash
    terraform init -migrate-state
    terraform state pull | head
    ```

---

## Capstone 1 — Highly available web app

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 360" role="img" aria-label="Capstone 1 architecture">
<marker id="m151" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect x="20" y="85" width="680" height="265" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="30" y="103">VPC 10.0.0.0/16</text></g>
<g data-step="2" class="keep"><rect x="60" y="115" width="285" height="220" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="70" y="133">us-east-1a</text></g>
<g data-step="2" class="keep"><rect x="375" y="115" width="285" height="220" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="385" y="133">us-east-1b</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="285" y="15" width="150" height="46" rx="3"/><text class="vz-label" x="360" y="34.5" text-anchor="middle">ALB</text><text class="vz-sub" x="360" y="52.5" text-anchor="middle">HTTP :80</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="85" y="145" width="235" height="40" rx="3"/><text class="vz-label" x="202.5" y="170" text-anchor="middle">public 10.0.10.0/24  +  NAT</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="400" y="145" width="235" height="40" rx="3"/><text class="vz-label" x="517.5" y="170" text-anchor="middle">public 10.0.20.0/24  +  NAT</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="85" y="205" width="235" height="46" rx="3"/><text class="vz-label" x="202.5" y="224.5" text-anchor="middle">private 10.0.100.0/24</text><text class="vz-sub" x="202.5" y="242.5" text-anchor="middle">web EC2 (ASG)</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="400" y="205" width="235" height="46" rx="3"/><text class="vz-label" x="517.5" y="224.5" text-anchor="middle">private 10.0.200.0/24</text><text class="vz-sub" x="517.5" y="242.5" text-anchor="middle">web EC2 (ASG)</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow-accent vz-dash" points="352,61 352,228 323,228" marker-end="url(#m151)"/></g>
<g data-step="4" class="keep"><polyline class="vz-arrow-accent vz-dash" points="368,61 368,228 397,228" marker-end="url(#m151)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-hw" x="85" y="275" width="235" height="44" rx="3"/><text class="vz-label" x="202.5" y="302" text-anchor="middle">RDS primary</text></g>
<g data-step="5" class="keep"><rect class="vz-box vz-hw" x="400" y="275" width="235" height="44" rx="3"/><text class="vz-label" x="517.5" y="302" text-anchor="middle">RDS standby</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="202,251 202,273" marker-end="url(#m151)"/></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="320,297 398,297" marker-end="url(#m151)"/></g>
</svg>
<ol class="mld-captions">
<li>VPC واحدة في us-east-1.</li>
<li><b>2 availability zones</b>. لو واحدة وقعت، التانية شغالة.</li>
<li>الـ <b>ALB</b> والـ NAT gateways بس هما اللي في الـ public subnets. NAT لكل AZ.</li>
<li>السيرفرات في الـ <b>private</b> subnets، ومحدش يوصلها غير الـ ALB. الـ Auto Scaling Group بيبدّل أي واحد يقع.</li>
<li><b>RDS Multi-AZ</b>: نسخة standby في الـ AZ التانية، والـ DB port مفتوح لـ webSG بس.</li>
</ol>
</div>

**Network**

- VPC `10.0.0.0/16` في `us-east-1`.
- 2 public: `10.0.10.0/24`, `10.0.20.0/24` · 2 private: `10.0.100.0/24`, `10.0.200.0/24`.
- NAT gateway لكل AZ، والـ private route tables بتبعت `0.0.0.0/0` لـ NAT بتاعة **نفس الـ AZ**.

**Compute و load balancing**

- سيرفر في كل private subnet، والـ EBS **encrypted**.
- **webSG**: ابدأ بـ 22 و 80 و 443، وبعدين ضيّقها: HTTP من **ALBSG** بس.
- target group **webTG** على 80 بـ health checks، و **ALB** بـ HTTP listener في الـ public subnets.
- **ALBSG**: inbound HTTP من الإنترنت، outbound HTTP لـ webSG.
- **ASG** + launch template + target tracking (متوسط CPU 50%).

**Database**: RDS **Multi-AZ**، والـ security group بتاعها يقبل من **webSG** بس.

**جرّب**: افتح الـ ALB DNS name كذا مرة. لازم تشوف الرد من AZ مختلفة. وبعدين `terraform destroy`.

الـ user data (Amazon Linux 2023، وبيقرا الـ AZ بـ IMDSv2):

```bash
#!/bin/bash
dnf update -y
dnf install -y httpd
systemctl enable --now httpd
TOKEN=$(curl -s -X PUT "http://169.254.169.254/latest/api/token" -H "X-aws-ec2-metadata-token-ttl-seconds: 60")
AZ=$(curl -s -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/placement/availability-zone)
echo "Hello from $(hostname -f) in $AZ" > /var/www/html/index.html
```

??? tip "تقسيم الملفات"

    ```text
    capstone1/
    ├── versions.tf      # terraform + providers + backend
    ├── network.tf       # VPC, subnets, IGW, NAT, route tables (use for_each over a map of AZs)
    ├── security.tf      # ALBSG, webSG, dbSG
    ├── compute.tf       # launch template, ASG, scaling policy
    ├── alb.tf           # ALB, target group, listener
    ├── database.tf      # aws_db_subnet_group, aws_db_instance (multi_az = true)
    ├── variables.tf
    └── outputs.tf       # alb_dns_name
    ```

    أو استخدم modules جاهزة: `terraform-aws-modules/vpc/aws` و `alb` و `autoscaling` و `rds`.

## Capstone 2 — Jenkins على EC2

المطلوب: Jenkins مفتوح من الإنترنت على **port 80**، و **SSH** من الـ IP بتاعك بس، وكله بـ Terraform.

1. VPC + internet gateway + route table + public subnet.
2. security group: 22 من الـ IP بتاعك، و 80 من أي حد.
3. user data يسطّب Java و Jenkins، ويخليه على 80 (NGINX قدام 8080 مثلاً).
4. EC2 + key pair + Elastic IP.
5. output فيه الـ URL. افتحه واتأكد.

??? tip "تلميح: user data (Amazon Linux 2023)"

    ```bash
    #!/bin/bash
    dnf install -y java-21-amazon-corretto nginx
    wget -O /etc/yum.repos.d/jenkins.repo https://pkg.jenkins.io/redhat-stable/jenkins.repo
    rpm --import <CURRENT_JENKINS_KEY_URL>   # see Jenkins Linux install docs (key rotates)
    dnf install -y jenkins
    systemctl enable --now jenkins
    cat > /etc/nginx/conf.d/jenkins.conf <<'EOF'
    server {
      listen 80;
      location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
      }
    }
    EOF
    systemctl enable --now nginx
    ```

    رابط الـ key بيتغير. خده من [صفحة Jenkins الرسمية](https://www.jenkins.io/doc/book/installing/linux/).

!!! danger "Jenkins على HTTP مفتوح للعالم = للتجربة بس"
    في الحقيقة: HTTPS، و SSO أو VPN، ومش على الإنترنت مباشرة.

Previous: [14 · Best practices](14-best-practices.md) · Next: [16 · Cheat sheet](16-cheatsheet.md)
