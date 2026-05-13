# FinSecure - AI Credit Scoring System 🏦🤖

**Final Year Project — AI-powered credit scoring for Sri Lankan small businesses.**

---

## 🌟 Features

- 🤖 **ML Credit Scoring Model** — Gradient Boosting + Random Forest (1,000 training samples)
- 💬 **AI Chatbot** — Google Gemini 2.5 Flash with personalized financial advice
- 📍 **Geo-Algorithm** — Haversine formula for bank branch matching
- 🏦 **Bank Officer Dashboard** — Approve/reject loan applications
- 🔐 **JWT Authentication** — Secure user login

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Django 6.0 + Django REST Framework |
| Frontend | React + Vite + TypeScript |
| Database | SQLite |
| ML Library | scikit-learn |
| AI Chatbot | Google Gemini (google-genai SDK) |
| Auth | JWT (SimpleJWT) |

---

## 📁 Project Structure

```
FinSecure_FINAL/
├── backend/        # Django REST API
├── frontend/       # React + Vite app
├── docs/           # Training data and documentation
└── README.md
```

---

## 🚀 Setup Guide

### Backend Setup

```bash
cd backend
python -m pip install django djangorestframework djangorestframework-simplejwt django-cors-headers google-genai numpy scikit-learn pandas
python manage.py migrate
```

**Add your Gemini API key:**

1. Get a free key from https://aistudio.google.com/app/apikey
2. Open `backend/config/settings.py`
3. Find: `GEMINI_API_KEY = "Enter your API key"`
4. Replace with your real key

**Run the server:**

```bash
python manage.py runserver
```

Backend runs at: http://localhost:8000

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: http://localhost:5173

---

## 👥 Demo Users

| Email | Password | Score | Risk |
|-------|----------|-------|------|
| kamal@gmail.com | (see fresh_demo.py) | 60 | Medium |
| nimal@gmail.com | (see fresh_demo.py) | 50 | Medium |
| ayesha@gmail.com | (see fresh_demo.py) | 21 | High |

---

## 🤖 AI / ML Components

| # | Component | Location |
|---|-----------|----------|
| 1 | ML Credit Scoring Model | `backend/api/utils.py` |
| 2 | Gemini AI Chatbot | `backend/api/views.py` → `chatbot()` |
| 3 | Haversine Geo-Algorithm | `backend/api/views.py` → `haversine_distance()` |
| 4 | AI Analysis Endpoint | `backend/api/views.py` → `ai_analysis()` |
| 5 | Auto Score Generation | `backend/api/views.py` → `auto_generate_score()` |

---

## 📊 ML Training Data

- **1,000 samples** generated from 5 Sri Lankan business categories
- **8 features:** income, expenses, years in business, cash flow ratio, etc.
- **80/20 train-test split**
- **Models:** Gradient Boosting (score) + Random Forest (risk class)
- See `docs/FinSecure_Training_Data.xlsx` for the full dataset

---

## 🔐 Security Note

All API keys have been removed from this version. You must add your own
Gemini API key before running. The placeholder text reads `"Enter your API key"`.

---

**Project by: [Your Name Here]**
**Final Year CS Project — 2026**
