# Engineering Approach & Architecture Brief

## 1. Core Priorities
When building this full-stack support and ticket management system, my primary objectives were:
* **Robust Type-Safety & Validation:** Ensuring that user inputs and database payloads are strictly validated at runtime using **Zod**, preventing malformed data from reaching the backend.
* **AI Resilience & Graceful Degradation:** Since LLM APIs on free tiers are prone to rate limits (`429 Too Many Requests`), I prioritized building an intelligent fallback mechanism (`lib/ai.ts`) that cycles through secondary models automatically so the application never breaks for the end-user.
* **Modular Full-Stack Architecture:** Leveraging **Next.js 16 App Router** to unify frontend UI and backend API routes cleanly, separating database schemas, validation logic.

## 2. Trade-Offs Made
To deliver a stable, production-ready prototype within tight constraints, I made the following architectural trade-offs:
* **Polling vs. WebSockets for Real-Time Updates:** Instead of introducing heavy infrastructure like Redis Pub/Sub or third-party WebSocket services (e.g., Pusher) for real-time ticket status updates, I implemented lightweight, interval-based polling on the client side (`useEffect` fetching after fixed time interval). This keeps the deployment lightweight and serverless-friendly while satisfying the requirement for near-real-time sync.
* **Synchronous AI Processing:** Ticket creation triggers the Gemini API call synchronously within the route handler to immediately save the AI draft response. While this works well for low-traffic volumes, it introduces a slight latency delay on the initial POST request.

## 3. Evolution into a Production System
If given the opportunity to scale this into a high-traffic enterprise production system, I would evolve it through the following steps:
* **Asynchronous Background Job Queues:** Offload AI generation tasks to a background worker queue using **BullMQ and Redis**. This drops API response times to under 100ms by returning a `202 Accepted` response immediately while processing the AI draft asynchronously.
* **Retrieval-Augmented Generation (RAG):** Integrate **MongoDB Atlas Vector Search** with Gemini embeddings (`text-embedding-004`) to index historical resolved tickets. This will allow the AI to pull context from past solutions, drastically improving the accuracy and relevance of auto-generated drafts.
* **Enterprise Authentication & RBAC:** Expand `bcryptjs` authentication into an enterprise-grade token rotation system using secure, `httpOnly` cookies with strict Role-Based Access Control (RBAC) separating Authors, Support Agents, and Administrators.
