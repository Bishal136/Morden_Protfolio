# Complete Production Deployment Guide (`Docker + Nginx + MongoDB Atlas + SSL + GitHub Webhook`)

এই গাইডে আপনার **Modern Portfolio** প্রোজেক্টটি একটি Linux VPS-এ **Docker Compose**, **Nginx Reverse Proxy**, **MongoDB Atlas** (কোনো ডকার MongoDB কন্টেইনার ছাড়া), **Let's Encrypt HTTPS**, এবং **GitHub Webhook Auto-Deploy** সহ শুরু থেকে শেষ পর্যন্ত ডেপ্লয় করার পূর্ণাঙ্গ ধাপ দেওয়া হলো।

---

## ১. আর্কিটেকচার ও ফাইল কাঠামো

এই প্রোজেক্টে **একটি মাত্র মেইন এনভায়রনমেন্ট ফাইল** ব্যবহার করা হয়েছে: **`server/.env`**।

| সার্ভিস / অংশ | ভূমিকা | ফাইল / পোর্ট |
| :--- | :--- | :--- |
| **`server`** (`portfolio_server`) | Node.js 22 + Express REST API ও অ্যাডমিন অথেনটিকেশন; বাইরের MongoDB Atlas-এ সংযুক্ত | `server/Dockerfile`, পোর্ট `5000` (ইন্টারনাল) |
| **`client`** (`portfolio_client`) | React 19 + Vite SPA (`VITE_API_BASE_URL=/api`), নন-রুট `nginx-unprivileged` | `client/Dockerfile`, পোর্ট `8080` (ইন্টারনাল) |
| **`nginx`** (`portfolio_nginx`) | মেইন Reverse Proxy, HTTPS/TLS টার্মিনেশন, `/uploads/` স্ট্যাটিক ডেলিভারি ও `/hooks/deploy` প্রক্সি | `nginx/templates/*`, পোর্ট `80` ও `443` |
| **`certbot`** (`portfolio_certbot`) | Let's Encrypt SSL সার্টিফিকেট ইস্যু ও অটো-রিনিউ (`--profile ssl`) | `certbot/conf`, `certbot/www` |
| **Webhook Runner (`systemd`)** | হোস্ট মেশিনে চলে; HMAC-SHA256 যাচাই করে `git pull` ও কন্টেইনার রিবিল্ড করে | `deploy/webhook-server.js`, পোর্ট `9000` (প্রাইভেট) |
| **Persistent Uploads** | প্রোজেক্টের ছবি/ভিডিও রিবিল্ডের পরেও অক্ষত থাকে | `./server/uploads` (হোস্ট বাইন্ড মাউন্ট) |

---

## ২. পূর্বশর্ত (VPS ও Domain প্রস্তুতি)

1. একটি **Ubuntu 22.04 / 24.04** (অথবা Debian) Linux VPS (কমপক্ষে 1 vCPU, 1–2 GB RAM)।
2. আপনার ডোমেইন প্রোভাইডারের DNS সেটিংসে **A Record** সেট করুন:
   - `@` (Root domain, যেমন `yourdomain.com`) $\rightarrow$ আপনার **VPS-এর Public IP**
   - `www` (ঐচ্ছিক, যেমন `www.yourdomain.com`) $\rightarrow$ আপনার **VPS-এর Public IP**
3. VPS-এ SSH করে লগইন করুন এবং প্রয়োজনীয় সফটওয়্যার (Git, Node.js >= 20, Docker Engine + Compose Plugin) ইনস্টল করুন:

```bash
sudo apt-get update && sudo apt-get install -y curl git ca-certificates gnupg ufw

# Node.js 22 LTS ইনস্টল
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs

# Docker Engine ও Docker Compose v2 Plugin ইনস্টল (অফিসিয়াল স্ক্রিপ্ট বা ডকুমেন্টেশন অনুযায়ী)
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker "$USER"
```

> লগআউট করে আবার SSH লগইন করুন যাতে `docker` গ্রুপ পারমিশন কার্যকর হয়। যাচাই করুন:
> ```bash
> docker --version && docker compose version && node --version
> ```

---

## ৩. প্রোজেক্ট ক্লোন ও `server/.env` কনফিগারেশন

VPS-এর উপযুক্ত ডিরেক্টরিতে (যেমন `/opt` বা আপনার হোম ফোল্ডারে) প্রোজেক্টটি ক্লোন করুন:

```bash
git clone https://github.com/Bishal136/Morden_Protfolio.git
cd Morden_Protfolio
```

> **গুরুত্বপূর্ণ:** সিকিউরিটির কারণে `server/.env` ফাইলটি `.gitignore`-এ থাকায় `git clone` বা `git push` দিয়ে এটি VPS-এ যায় না। তাই লোকাল কম্পিউটার থেকে নিরাপদে `scp` করে পাঠান অথবা VPS-এ তৈরি করুন:

**অপশন A — লোকাল পিসি থেকে সরাসরি আসল `server/.env` কপি করা (সবচেয়ে সহজ):**
*(নিজের লোকাল প্রোজেক্ট ফোল্ডার থেকে চালান; `YOUR_VPS_IP`-এর জায়গায় VPS-এর IP দিন)*
```bash
scp server/.env root@YOUR_VPS_IP:/var/www/Mordern_Protfolio/server/.env
```

**অপশন B — VPS-এ নতুন করে তৈরি ও এডিট করা:**
```bash
cp server/.env.example server/.env
nano server/.env
```

`server/.env`-এর ভেতরে এই ভ্যালুগুলো সঠিকভাবে সেট করুন:

1. **শক্তিশালী সিক্রেট জেনারেট করুন** (টার্মিনালে আলাদা কমান্ড চালিয়ে কপি করুন):
   ```bash
   # JWT Secrets (ACCESS_TOKEN_SECRET এবং REFRESH_TOKEN_SECRET-এর জন্য ২ বার আলাদা করে চালান)
   openssl rand -hex 64

   # GitHub Webhook Secret (GITHUB_WEBHOOK_SECRET-এর জন্য)
   openssl rand -hex 32
   ```
2. **গুরুত্বপূর্ণ ভ্যারিয়েবল চেকলিস্ট (`server/.env`)**:
   - `DOMAIN=yourdomain.com` *(আপনার আসল ডোমেইন দিন; `yourdomain.com` বা `localhost` রাখবেন না)*
   - `CERTBOT_EMAIL=you@yourdomain.com` *(SSL রিনিউ অ্যালার্টের জন্য বৈধ ইমেইল)*
   - `MONGO_URI=...` *(আপনার MongoDB Atlas কানেকশন স্ট্রিং)*
   - `ADMIN_EMAIL=...` এবং `ADMIN_PASSWORD=...` *(শক্তিশালী অ্যাডমিন পাসওয়ার্ড)*
   - `ACCESS_TOKEN_SECRET=...` এবং `REFRESH_TOKEN_SECRET=...`
   - `GOOGLE_CLIENT_ID=...`, `GOOGLE_CLIENT_SECRET=...`
   - `VITE_API_BASE_URL=/api` *(একই ডোমেইন থেকে Nginx প্রক্সি হওয়ায় `/api` রাখুন)*
   - `VITE_SERVER_URL=` *(খালি রাখুন)*
   - `VITE_GOOGLE_CLIENT_ID=...` *(আপনার `GOOGLE_CLIENT_ID`-এর সমান মান)*
   - `COOKIE_SECURE=auto` ও `COOKIE_SAME_SITE=lax`
   - `GITHUB_WEBHOOK_SECRET=...` *(ওপরের `openssl rand -hex 32` থেকে পাওয়া ভ্যালু)*
   - `DEPLOY_BRANCH=main`

---

## ৪. MongoDB Atlas ও Google OAuth কনফিগারেশন

1. **MongoDB Atlas Network Access**:
   - Atlas ড্যাশবোর্ড $\rightarrow$ **Security $\rightarrow$ Network Access $\rightarrow$ Add IP Address**।
   - আপনার **VPS-এর Public IP** যোগ করুন (প্রোডাকশনে অকারণে `0.0.0.0/0` খুলে রাখা এড়িয়ে চলুন)।
2. **Google Cloud Console (যদি Google Login ব্যবহার করেন)**:
   - **APIs & Services $\rightarrow$ Credentials $\rightarrow$ OAuth 2.0 Client IDs**।
   - **Authorized JavaScript origins**-এ আপনার প্রোডাকশন ডোমেইন যোগ করুন:
     - `https://yourdomain.com`
     - `https://www.yourdomain.com` *(যদি `www` ব্যবহার করেন)*

---

## ৫. অটোমেটেড VPS সেটআপ ও প্রথমবার চালু করা

প্রোজেক্ট রুটে থেকেই সেটআপ স্ক্রিপ্টটি চালান:

```bash
sudo ./deploy/setup-vps.sh
```

এই স্ক্রিপ্টটি যা যা স্বয়ংক্রিয়ভাবে করে:
- `server/.env` ও Docker/Node ডিপেন্ডেন্সি যাচাই করে।
- `server/uploads/images`, `server/uploads/videos`, `certbot/conf`, `certbot/www` ফোল্ডার তৈরি করে এবং নন-রুট কন্টেইনারের জন্য (`1000:1000`) পারমিশন ঠিক করে।
- UFW ফায়ারওয়ালে পোর্ট `22` (SSH), `80` (HTTP), এবং `443` (HTTPS) অ্যালাউ করে (`9000` বা `5000` বাইরে থেকে ব্লকড থাকে)।
- `/etc/systemd/system/portfolio-webhook.service` ইনস্টল ও চালু করে।
- `/etc/cron.d/portfolio-certbot-renew`-তে দৈনিক SSL অটো-রিনিউ ক্রন সেট করে।
- `docker compose --env-file server/.env up -d --build` চালিয়ে পুরো অ্যাপটি HTTP মোডে চালু করে।

> **নোট (Firewall চালু করা):** যদি আগে থেকেই UFW অফ থাকে, তাহলে `sudo ufw status` দেখে নিশ্চিত হোন `OpenSSH`, `80/tcp`, `443/tcp` Allow করা আছে—এরপর চালু করুন:
> ```bash
> sudo ufw enable
> ```

এখন ব্রাউজারে `http://<VPS_IP>` বা `http://yourdomain.com` ও `http://yourdomain.com/api/health` খুলে দেখুন সাইট রেসপন্স করছে।

---

## ৬. HTTPS / SSL সার্টিফিকেট চালু করা (Let's Encrypt)

আপনার ডোমেইনের DNS A Record VPS IP-তে সঠিকভাবে পয়েন্ট হয়ে গেলে (যাচাই করতে পারেন: `getent hosts yourdomain.com`), এই এক কমান্ডে SSL চালু করুন:

> **টিপস (Cloudflare ব্যবহার করলে):**
> - `./deploy/init-ssl.sh` চালানোর আগে Nginx পোর্ট `443`-এ একটি টেম্পোরারি ফলব্যাক সার্টিফিকেট দিয়ে লিসেন করে (যাতে **Error 521** না আসে)। Cloudflare **SSL/TLS $\rightarrow$ Overview**-এ প্রথমে **Full** রাখুন।
> - নিচের `./deploy/init-ssl.sh` কমান্ডটি চালিয়ে আসল Let's Encrypt সার্টিফিকেট নেওয়ার পর Cloudflare SSL মোড **Full (Strict)**-এ রাখতে পারবেন (**Flexible** মোড কখনোই রাখবেন না, এতে রিডিরেক্ট লুপ হয়)।

```bash
./deploy/init-ssl.sh
```

> **টিপস:** প্রোডাকশন SSL নেওয়ার আগে টেস্ট করতে চাইলে `CERTBOT_STAGING=1 ./deploy/init-ssl.sh` চালিয়ে ACME ভেরিফিকেশন চেক করে নিতে পারেন (পরে আসল সার্টিফিকেটের জন্য `certbot/conf` ক্লিন করে `CERTBOT_STAGING` ছাড়া চালাবেন)।

এটি সফল হলে:
- Certbot সার্টিফিকেট ইস্যু করবে।
- Nginx স্বয়ংক্রিয়ভাবে `https.conf.template` লোড করে HTTP $\rightarrow$ HTTPS রিডিরেক্ট, TLS 1.2/1.3 এবং HSTS চালু করবে।
- `https://yourdomain.com` ব্রাউজারে সম্পূর্ণ HTTPS-এ চলবে।

---

## ৭. প্রোডাকশন অ্যাডমিন অ্যাকাউন্ট তৈরি (প্রয়োজনে)

যদি আপনার ডাটাবেসে এখনো `server/.env`-এর `ADMIN_EMAIL` / `ADMIN_PASSWORD` দিয়ে অ্যাডমিন ইউজার না থাকে, তাহলে একবার কন্টেইনারের ভেতর সিড কমান্ড চালান:

```bash
docker compose --env-file server/.env exec server npm run seed:admin
```

---

## ৮. GitHub Webhook অটো-ডেপ্লয় সেটআপ

এখন থেকে আপনি `main` ব্রাঞ্চে `git push` করলেই VPS নিজে থেকে কোড টেনে এনে রিবিল্ড করবে।

1. আপনার GitHub রিপোজিটরি খুলুন $\rightarrow$ **Settings $\rightarrow$ Webhooks $\rightarrow$ Add webhook**।
2. নিচের তথ্যগুলো দিন:
   - **Payload URL:** `https://yourdomain.com/hooks/deploy`
   - **Content type:** `application/json`
   - **Secret:** আপনার `server/.env`-এর `GITHUB_WEBHOOK_SECRET` মানটি হুবহু পেস্ট করুন
   - **SSL verification:** `Enable SSL verification`
   - **Which events would you like to trigger this webhook?** $\rightarrow$ **Just the `push` event.**
   - **Active** চেকবক্সে টিক দিয়ে **Add webhook** চাপুন।
3. **Recent Deliveries** ট্যাবে GitHub-এর `ping` ইভেন্টে সবুজ টিক (`200 OK` / `{"ok":true,"event":"ping","message":"pong"}`) এসেছে কি না দেখুন।

> **গুরুত্বপূর্ণ:** VPS থেকে `git pull` কাজ করার জন্য GitHub রিপোজিটরি প্রাইভেট হলে VPS-এ GitHub **Deploy Key** (SSH Key) সেট করা থাকতে হবে।

---

## ৯. দৈনন্দিন অপারেশন, লগ ও ট্রাবলশুটিং কমান্ড

### কন্টেইনার স্ট্যাটাস ও লগ দেখা
```bash
# সব কন্টেইনারের অবস্থা
docker compose --env-file server/.env ps

# লাইভ লগ দেখা
docker compose --env-file server/.env logs -f --tail=100
docker compose --env-file server/.env logs -f server
docker compose --env-file server/.env logs -f nginx
```

### GitHub Webhook ডিমনের স্ট্যাটাস ও ডেপ্লয় লগ
```bash
sudo systemctl status portfolio-webhook
sudo journalctl -u portfolio-webhook -f
tail -f deploy/deploy.log
```

### ম্যানুয়ালি আপডেট বা `server/.env` পরিবর্তনের পর রিস্টার্ট
- শুধু `server/.env`-এর ব্যাকএন্ড ভ্যালু (যেমন `ADMIN_PASSWORD`, `MONGO_URI`) বদলালে:
  ```bash
  docker compose --env-file server/.env up -d server
  ```
- যদি `VITE_GOOGLE_CLIENT_ID` বা ফ্রন্টএন্ড কোড বদলান, তাহলে `client` ইমেজ রিবিল্ড করতে হবে:
  ```bash
  docker compose --env-file server/.env up -d --build
  ```
- অথবা সরাসরি অটো-ডেপ্লয় স্ক্রিপ্ট চালাতে পারেন:
  ```bash
  sudo ./deploy/deploy.sh
  ```

### ব্যাকআপ নেওয়ার জরুরি ফোল্ডার
ডাটাবেস MongoDB Atlas-এ থাকায় VPS থেকে নিয়মিত শুধু নিচের দুটি ফোল্ডার ব্যাকআপ রাখলেই চলবে:
- `./server/uploads/` (আপলোড করা ছবি ও ভিডিও)
- `./server/.env` এবং `./certbot/conf/` (কনফিগ ও SSL কী)
