# 🎫 Support Desk — AI Support & Operations Portal

A modern, full-stack web application designed to streamline user support tickets, operations triage, and automated AI draft generation. Built with Next.js 16 (App Router), MongoDB, TypeScript, Zod, and the Google Gemini API.

---

<<<<<<< HEAD
### Demo Credentials
- **Admin:** `admin@supportdesk.com` / `adminpassword123`
- **User:** Use any seeded user email with password `password123`
=======
### Credentials
- Admin: admin@bookleafpub.com / adminpassword123
- Author: vikram.joshi@email.com (Use any seeded author email) with password password123
>>>>>>> 591b90b8e40f4d07541dc78aad0690d5a51e5e9b

## 🚀 Getting Started & Local Setup

### Prerequisites

Ensure you have the following installed on your machine:
- **Node.js**: `v18.x` or higher
- **npm**
- **MongoDB**: A running local MongoDB instance or a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster URL.
- **Google Gemini API Key**: Obtain a free API key from [Google AI Studio](https://aistudio.google.com/).

---

### Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/Shivanshu-Jha/support-desk.git](https://github.com/Shivanshu-Jha/support-desk.git)
   cd support-desk

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env.local` file in the root directory and add the following keys:
   ```env
   # Database
   MONGODB_URI=your mongodb uri here

   # Gemini AI
   GEMINI_API_KEY=your_gemini_api_key_here

   ```

4. **Seed the Database (Optional):**
   Populate sample author accounts and their publishing records:
   ```bash
   npm run seed
   ```

5. **Run the Development Server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🏗️ Architecture Decisions & Rationales

```
┌─────────────────────────────────────────────────────────┐
│                      Next.js 14                        │
│ ┌──────────────────────┐      ┌──────────────────────┐  │
│ │   Frontend (React)   │ <--> │  API Routes / Server │  │
│ └──────────────────────┘      └──────────┬───────────┘  │
└──────────────────────────────────────────┼──────────────┘
                                           │
                     ┌─────────────────────┴─────────────────────┐
                     ▼                                           ▼
          ┌─────────────────────┐                     ┌─────────────────────┐
          │   MongoDB / Mongoose│                     │  Google Gemini API  │
          └─────────────────────┘                     └─────────────────────┘
```

### 1. **Framework: Next.js 16 (App Router) with TypeScript**
* **Why:** Full-stack capabilities allow API routes and frontend UI to live seamlessly in a single repository, eliminating CORS complexities and reducing deployment overhead. TypeScript provides end-to-end type safety, preventing common runtime bugs.

### 2. **Database: MongoDB with Mongoose Connection Caching**
* **Why:** Flexible, document-oriented schema design is ideal for nested ticket histories, AI responses, and metadata. I implemented a singleton connection cache (`global.mongoose`) in `lib/db.ts` to prevent serverless connection exhaustion during Next.js hot-reloads and API invocations.

### 3. **Type Safety & Data Validation: Zod**
* **Why:** Validates incoming HTTP payloads at runtime before hitting database or AI handlers, returning structured 400 validation errors immediately if data is missing or malformed.

### 4. **Styling: Tailwind CSS**
* **Why:** Utility-first framework enables rapid prototyping and consistent responsive UI components without extra bundle weight.

---

## 🤖 AI Integration Architecture

The portal leverages Google's **Gemini 3.8 Flash** and **Gemini 3.6 Flash** model to automatically draft initial support responses when a ticket is created.

```
Incoming Ticket Request
       │
       ▼
 ┌───────────┐         Quota Exceeded (429)?
 │ Zod Check │ ──▶ ┌───────────────────────────────┐
 └─────┬─────┘     │ Fallback Model Loop Execution │
       │           └──────────────┬────────────────┘
       ▼                          │
 ┌───────────┐                    ▼
 │ Save to DB│ ◄────── Store Draft / Fallback Text
 └───────────┘
```

### 1. Prompt Engineering Strategy
* **Context Priming:** System prompts prime Gemini as an empathetic, professional support representative for Support Desk.
* **Structured Payload:** Variables like `authorName`, `category`, `subject`, and `message` are formatted explicitly in the prompt to reduce hallucinations and ensure personalized responses.
* **Tone Guardrails:** Prompts explicitly forbid promising unrealistic publishing timelines or legally binding commitments.

### 2. Resilience & Error Handling
* **Graceful Degradation:** AI generation is non-blocking to the ticket submission pipeline. If the AI service fails or hits a rate limit, the support ticket is still saved successfully, and a fallback draft flag is raised (`"AI Draft unavailable at creation"`).
* **Model Fallback Cascade:** Implemented a retry loop (`modelsToTry`) that automatically attempts execution with secondary models (e.g., alternative Flash or Pro models) when encountering `429 Rate Limit` or temporary `5xx` errors.

### 3. Cost & Rate Limit Management
* **Free Tier Awareness:** Implemented daily request tracking and non-null assertion guards to handle `20 requests/day` free tier quotas effectively.
* **Model Choice:** `gemini-3.8-flash` was selected specifically for its optimal balance of fast generation times, low token overhead, and cost efficiency compared to larger models.

---

## 🔌 API Documentation Summary

### 🎟️ Support Tickets API (`/api/tickets`)

| Method | Endpoint | Description | Payload / Query |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/tickets` | List tickets | Query: `?status=open&category=Manuscript` |
| **POST** | `/api/tickets` | Create ticket & trigger AI draft | `{ authorName, email, category, subject, message }` |
| **GET** | `/api/tickets/:id` | Fetch single ticket details | Path parameter: `id` |
| **PATCH** | `/api/tickets/:id` | Update ticket status/admin reply | `{ status: "resolved", adminReply: "..." }` |


---

## ⚠️ Known Limitations & Future Improvements

### Current Limitations
1. **Gemini Free Tier Quota Limits:** Free Tier is restricted to 20 requests/day per model. High-volume traffic may hit `429 RESOURCE_EXHAUSTED` unless billing is enabled.
2. **In-Memory Caching:** Database caching is constrained to the application runtime memory instance.

### Planned Enhancements
* **Background Queue Processing:** Shift AI response generation from synchronous API execution to an asynchronous background job queue (e.g., Redis + BullMQ or Upstash) to drastically speed up `POST /api/tickets` response times.
* **Vector Search / RAG Integration:** Connect Gemini to a vector store (e.g., Pinecone or MongoDB Vector Search) loaded with guidelines so the AI can answer complex policy questions with high precision.


