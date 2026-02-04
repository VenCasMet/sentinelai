🛡️ SentinelAI

Adaptive API Security, Rate Limiting & Risk Scoring Engine. SentinelAI is a production-ready backend security layer built with NestJS + Redis that protects APIs from abusive traffic using rate limiting and adaptive risk scoring.

Instead of simple request limits, SentinelAI analyzes request behavior in real time, assigns a risk score (0–100) per client, and automatically allows, throttles, or blocks requests.

🚀 Live Deployment

Base URL:

    https://sentinelai-production.up.railway.app


⚠️ Note: This is an API-only service. The root path (/) intentionally returns 404.

✨ Key Features

  🔐 Adaptive Risk Scoring (0–100)

  ⚡ Redis-backed Rate Limiting

  🚫 Automatic IP Banning with TTL

  🧠 Behavior-based detection

  -Request frequency

  -Suspicious User-Agents

  -Sensitive paths (/login, /admin, /auth)

  🛠️ Admin APIs

  -View active bans

  -Unban IPs

  -Inspect risk scores

  ☁️ Production deployed on Railway

  🔄 Redis TTL-based decay (auto recovery)

🧠 How SentinelAI Works (High Level)

    Incoming Request
           ↓
    Rate Limiter (Redis)
           ↓
    Risk Scoring Engine
           ↓
    Decision Engine
           ↓
    ALLOW | THROTTLE | BLOCK


Each request is evaluated based on current behavior + historical risk stored in Redis.

📊 Risk Scoring Logic

Risk score increases when:

-High request volume

-Accessing sensitive routes

-Missing or suspicious User-Agent

-Repeated abusive behavior

Score Range	      Action
0–59	            ✅ Allow
60–89	            ⚠️ Throttle
90–100	          🚫 Block + Ban

Bans expire automatically using Redis TTL.

🔌 API Endpoints

    Public Test Endpoint

GET /test


Response (allowed):

    {
      "message": "Request allowed",
      "ip": "::1",
      "userAgent": "PostmanRuntime/7.51.1",
      "timestamp": 1700000000000
    }

🔐 Admin APIs (Protected)

All admin routes require an API key.

Header Required

    X-ADMIN-API-KEY: super-secret-admin-key

Get Active Bans

    GET /admin/bans


Response:

    ["ban::1"]

Get Risk Score for IP

    GET /admin/risk/:ip

Unban an IP

    DELETE /admin/ban/:ip


Response:

    { "status": "unbanned" }

🧪 How to Test the System

1️⃣ Normal Traffic (Allowed)

    curl https://sentinelai-production.up.railway.app/test

2️⃣ Simulate Attack (Blocked)

Use Postman Runner:

-Endpoint: /test

-Iterations: 150

-Delay: 0ms

-User-Agent: curl/7.81.0

After several requests:

    403 Forbidden
    "Request blocked due to high risk"

3️⃣ Verify Ban

    GET /admin/bans

4️⃣ Unban IP

    DELETE /admin/ban/:ip

🧰 Tech Stack

Backend: NestJS (TypeScript)

Cache / State: Redis (Upstash compatible)

Security Layer: Custom Interceptors

Deployment: Railway

Testing: Postman / curl

⚙️ Environment Variables

Create a .env file:

    PORT=3000
    REDIS_URL=rediss://:<password>@<host>:6379
    ADMIN_API_KEY=super-secret-admin-key

🏗️ Project Structure

    src/
     ├── database/
     │   ├── redis.module.ts
     │   └── redis.client.ts
     ├── security/
     │   ├── rate-limiter.service.ts
     │   ├── risk-scoring.service.ts
     │   ├── request.interceptor.ts
     │   └── risk-score.types.ts
     ├── admin/
     │   ├── admin.controller.ts
     │   ├── admin.service.ts
     │   └── admin-api-key.guard.ts
     └── app.module.ts

⚠️ Important Notes

This is rule-based risk scoring, not ML-based AI

Designed to be extended with ML models later

Admin routes are explicitly bypassed from risk blocking

Redis TTL ensures automatic recovery

📈 Use Cases

API abuse protection

Bot detection

Rate limiting replacement

Security middleware for microservices

Interview-ready backend project
