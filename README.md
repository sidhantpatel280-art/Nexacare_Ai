# NexaCare AI — AI Healthcare Platform (Working Scaffold)

A full-stack healthcare platform with a **real, working core loop**: authentication,
AI medical report analysis (OCR + Claude), an AI health assistant chatbot, an
explainable health score, a symptom checker, doctor search & appointment booking,
medicine tracking, notifications, and an admin panel.

> This build focuses on making the core AI health-loop genuinely work end-to-end,
> rather than stubbing out every module from the original spec (video calling,
> wearable sync, multi-language UI, etc.). See **"What's not built yet"** below —
> the architecture is designed so those can be added without a rewrite.

## Stack
- **Frontend:** React + TypeScript + Vite, Tailwind CSS, React Router, Recharts, Axios
- **Backend:** Node.js + Express, MongoDB (Mongoose)
- **AI:** Anthropic Claude API (`@anthropic-ai/sdk`) for report analysis, chatbot, and symptom triage
- **OCR:** Tesseract.js (images) + pdf-parse (PDFs)
- **Auth:** JWT (access + refresh tokens), bcrypt password hashing, RBAC (patient/doctor/admin)

## Project structure
```
nexacare-ai/
  backend/          Express API, MongoDB models, AI + OCR services
  frontend/          React + TS + Vite SPA
```

## 1. Setup

### Backend
```bash
cd backend
npm install
cp .env.example .env
# edit .env:
#   MONGO_URI      -> your MongoDB Atlas connection string
#   JWT_SECRET / JWT_REFRESH_SECRET -> any long random strings
#   ANTHROPIC_API_KEY -> your Anthropic API key (console.anthropic.com)
npm run seed   # creates demo admin, patient, and 3 doctors
npm run dev    # starts on http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm run dev    # starts on http://localhost:5173, proxies /api to :5000
```

Open http://localhost:5173 in your browser.

## 2. Demo logins (after `npm run seed`)
| Role    | Email                     | Password      |
|---------|---------------------------|---------------|
| Admin   | admin@nexacare.ai         | Admin@12345   |
| Patient | patient@nexacare.ai       | Patient@123   |
| Doctor  | ananya.rao@nexacare.ai    | Doctor@123    |

## 3. What's fully working
- Register/login with JWT access + refresh tokens, RBAC
- Personal health dashboard: animated health-score gauge (0–100), BMI, and a
  **transparent, rule-based explanation** of the score (not a black box — good
  for demoing/explaining in an ML project context)
- AI Medical Report Analyzer: upload PDF/JPG/PNG → OCR extraction → Claude
  explains it in plain language, flags abnormal values, assigns a risk level
- AI Health Assistant chatbot with persistent conversation history
- AI Symptom Checker: possible conditions, recommended specialist, urgency flag
- Doctor search/filtering + appointment booking with slot-clash prevention
- Medicine tracker (add/edit/remove, dosage & quantity)
- In-app notifications (report ready, appointment booked)
- Admin panel: platform analytics, doctor verification queue

## 4. What's not built yet (clear extension points)
- **Live video/audio consultations & screen sharing** — needs a WebRTC provider
  (e.g. Twilio, Daily.co, or Agora); `Appointment.mode` already supports "video"/"audio"
- **Doctor-side dashboard UI** (backend routes for prescriptions/appointments already exist)
- **Vaccination tracker, mental wellness module, medical history timeline** — same
  model/controller/route pattern as `Medicine.js` can be copied
- **Push/email notifications** — `Notification` model exists; wire up a mail service
  (e.g. Nodemailer) or web-push
- **Multi-language UI** — add `i18next` + translation JSON files
- **Wearable integration** (Google Fit / Apple Health) — needs OAuth + their SDKs
- **Swagger/OpenAPI docs** — can be generated from the existing route/controller structure

## 5. Notes on the AI
- `backend/src/services/aiService.js` centralizes all Claude prompts — report
  analysis, chat, and symptom triage. Every response includes a "not a diagnosis"
  disclaimer per the prompts.
- The health score in `backend/src/utils/healthScore.js` is intentionally a
  **transparent rule-based model** (BMI, lifestyle, lab abnormalities) rather
  than an opaque ML model — it shows its reasoning on the dashboard, which is
  usually what evaluators want to see in a student ML project.
- Report analysis runs asynchronously after upload (immediate 202 response),
  and the frontend polls every few seconds until it's marked "completed".

## 6. Security included
JWT auth, bcrypt password hashing, Helmet, CORS, rate limiting, file-type/size
validation on uploads, RBAC middleware, centralized error handling.
