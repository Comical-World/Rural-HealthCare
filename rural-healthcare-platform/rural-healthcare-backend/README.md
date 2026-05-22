# 🌿 Rural Healthcare Platform

A full-stack healthcare management platform for rural India — connecting patients with doctors, managing health records, and providing AI-powered health consultations.

---

## Tech Stack

| Layer       | Technology                              |
|-------------|------------------------------------------|
| Frontend    | React 18, Vite 5, Tailwind CSS, React Router 6 |
| Backend     | Spring Boot 3.2, Java 17, Maven          |
| Database    | PostgreSQL (`rural_healthcare_v2`)       |
| Auth        | JWT (HMAC-SHA256), BCrypt passwords      |
| AI          | Google Gemini 1.5 Flash                  |
| i18n        | English + Hindi (284 keys)              |

---

## Quick Start

### Prerequisites
- Java 17+
- Maven 3.8+
- Node.js 18+
- PostgreSQL 14+

---

### 1. Database Setup

```sql
-- Run in psql or pgAdmin
CREATE DATABASE rural_healthcare_v2;
```

---

### 2. Backend Setup

```bash
cd rural-healthcare-backend
```

Edit `src/main/resources/application.properties`:
```properties
spring.datasource.password=YOUR_POSTGRES_PASSWORD
```

Set Gemini API key (optional — demo mode works without it):
```bash
# Get free key at: https://aistudio.google.com/app/apikey
export GEMINI_API_KEY=AIzaSyB7Ucak-H14Yk4qpGiWD3AXRS5XzU3tUTU
```

Run:
```bash
mvn spring-boot:run
```

On first start you'll see:
```
✅ Admin user seeded:   admin@healthcare.com  | password: Admin@123
✅ Demo patient seeded: patient@healthcare.com | password: Patient@123
✅ Seeded 4 sample doctors
✅ Seeded 3 sample patients
```

Backend runs at: **http://localhost:8080**

---

### 3. Frontend Setup

```bash
cd rural-healthcare-frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## Seeded Credentials

| Role    | Email                      | Password     |
|---------|----------------------------|--------------|
| ADMIN   | admin@healthcare.com       | Admin@123    |
| PATIENT | patient@healthcare.com     | Patient@123  |

---

## API Reference

### Auth (Public)
| Method | Endpoint              | Description         |
|--------|-----------------------|---------------------|
| POST   | `/api/auth/login`     | Login → JWT token   |
| POST   | `/api/auth/register`  | Register new user   |
| GET    | `/api/health`         | Server liveness     |

### Stats (Authenticated)
| Method | Endpoint      | Description          |
|--------|---------------|----------------------|
| GET    | `/api/stats`  | Live dashboard stats |

### Doctors (JWT required)
| Method | Endpoint                     | Role        |
|--------|------------------------------|-------------|
| GET    | `/api/doctors`               | Any         |
| GET    | `/api/doctors/{id}`          | Any         |
| GET    | `/api/doctors/specializations` | Any       |
| POST   | `/api/doctors`               | ADMIN only  |
| PUT    | `/api/doctors/{id}`          | ADMIN only  |
| DELETE | `/api/doctors/{id}`          | ADMIN only  |

### Patients (JWT required)
| Method | Endpoint                              | Role        |
|--------|---------------------------------------|-------------|
| GET    | `/api/patients`                       | Any         |
| GET    | `/api/patients/{id}`                  | Any         |
| POST   | `/api/patients`                       | Any         |
| PUT    | `/api/patients/{id}`                  | Any         |
| DELETE | `/api/patients/{id}`                  | ADMIN only  |
| GET    | `/api/patients/{id}/records`          | Any         |
| POST   | `/api/patients/{id}/records`          | Any         |
| PUT    | `/api/patients/{id}/records/{rid}`    | Any         |
| DELETE | `/api/patients/{id}/records/{rid}`    | Any         |

### Records (JWT required)
| Method | Endpoint        | Description             |
|--------|-----------------|-------------------------|
| GET    | `/api/records`  | All records, flat view  |

### AI Consultation (JWT required)
| Method | Endpoint           | Description              |
|--------|--------------------|--------------------------|
| POST   | `/api/ai/consult`  | Get AI health guidance   |
| GET    | `/api/ai/status`   | AI service status        |

---

## Project Structure

```
rural-healthcare-backend/
├── pom.xml
└── src/main/java/com/healthcare/rural/
    ├── RuralHealthcareApplication.java
    ├── config/
    │   ├── ApplicationConfig.java      # UserDetailsService bean
    │   ├── DataSeeder.java             # Seeds users, doctors, patients on startup
    │   └── SecurityConfig.java        # JWT filter chain, CORS, route rules
    ├── controller/
    │   ├── AiController.java          # POST /api/ai/consult
    │   ├── AuthController.java        # POST /api/auth/login, /register
    │   ├── DoctorController.java      # CRUD /api/doctors
    │   ├── HealthController.java      # GET /api/health, /api/stats
    │   ├── PatientController.java     # CRUD /api/patients + nested records
    │   └── RecordsController.java     # GET /api/records (flat)
    ├── dto/
    │   ├── AiDto.java                 # ConsultRequest, ConsultResponse
    │   ├── AuthDto.java               # RegisterRequest, LoginRequest, AuthResponse
    │   ├── DoctorDto.java             # DoctorRequest, DoctorResponse
    │   └── PatientDto.java            # PatientRequest, HealthRecordRequest, etc.
    ├── entity/
    │   ├── Doctor.java
    │   ├── HealthRecord.java
    │   ├── Patient.java
    │   └── User.java                  # implements UserDetails, Role enum
    ├── exception/
    │   ├── AppException.java          # Custom exception with HttpStatus
    │   └── GlobalExceptionHandler.java # @RestControllerAdvice
    ├── repository/
    │   ├── DoctorRepository.java
    │   ├── HealthRecordRepository.java
    │   ├── PatientRepository.java
    │   └── UserRepository.java
    ├── security/
    │   ├── JwtAuthenticationFilter.java
    │   └── JwtService.java
    └── service/
        ├── AuthService.java
        ├── DoctorService.java
        ├── GeminiAiService.java        # Gemini API integration
        └── PatientService.java

rural-healthcare-frontend/
├── index.html
├── package.json
├── vite.config.js                     # Proxy /api → :8080
├── tailwind.config.js                 # Forest/Clay design tokens
└── src/
    ├── App.jsx                        # All routes, LanguageProvider > AuthProvider
    ├── main.jsx
    ├── index.css                      # Design system (btn, card, input, badge, skeleton)
    ├── context/
    │   ├── AuthContext.jsx            # JWT state, localStorage key: jwtToken
    │   └── LanguageContext.jsx        # t() resolver, localStorage key: preferredLanguage
    ├── services/
    │   └── api.js                     # Axios + JWT interceptor, all service modules
    ├── components/
    │   ├── AddDoctorModal.jsx
    │   ├── AppLayout.jsx
    │   ├── LanguageSwitcher.jsx       # Sidebar (dark) + Login (light) variants
    │   ├── PatientModal.jsx
    │   ├── ProtectedRoute.jsx
    │   ├── RecordModal.jsx
    │   └── Sidebar.jsx
    ├── i18n/
    │   ├── en.json                    # 284 English keys
    │   └── hi.json                    # 284 Hindi keys
    └── pages/
        ├── AiConsultPage.jsx          # Chat UI + Gemini structured responses
        ├── DashboardPage.jsx          # Live stats from /api/stats
        ├── DoctorsPage.jsx
        ├── LoginPage.jsx
        ├── NotFoundPage.jsx
        ├── PatientsPage.jsx           # Cards + inline records drawer
        ├── RecordsPage.jsx            # Accordion flat view
        └── RegisterPage.jsx
```

---

## Features

### Authentication
- JWT-based stateless auth (stored in `localStorage` as `jwtToken`)
- BCrypt password hashing (strength 12)
- Role-based access: `ADMIN` and `PATIENT`
- Auto-redirect to `/login` on 401

### Doctors Module
- Grid of doctor cards with specialization, location, availability badge
- Search by name/location/pincode, filter by specialization and availability
- ADMIN can add, edit, delete doctors
- 12 specializations supported

### Patients Module
- Full patient profiles with demographics, medical history, blood group, allergies
- Inline records drawer — click "View Records" to see all records per patient without leaving the page
- ADMIN can delete patients (cascades records)

### Health Records
- 7 record types: Consultation, Lab Result, Prescription, Vaccination, Surgery, Follow-up, Other
- Linked to both Patient and Doctor
- Flat records view (`/records`) with accordion expand for full details
- Type-colored badges per record category

### AI Health Consult
- POST symptoms to `/api/ai/consult` → Gemini 1.5 Flash
- Returns structured JSON: urgency level, possible conditions, recommended actions, home remedies, when-to-see-doctor
- Urgency triage: LOW 🟢 / MEDIUM 🟡 / HIGH 🟠 / EMERGENCY 🔴
- Graceful demo mode when `GEMINI_API_KEY` is not configured
- Full Hindi support — sends `language: "hi"` to prompt Gemini in Hindi

### Multilanguage (i18n)
- 284 translation keys — English and Hindi
- Language stored in `localStorage` as `preferredLanguage`
- Switcher embedded in sidebar (dark variant) and login page (light variant)
- Dynamic UI — all labels, errors, toasts, placeholders translate instantly

---

## Environment Variables

| Variable         | Required | Description                         |
|------------------|----------|-------------------------------------|
| `GEMINI_API_KEY` | Optional | Google Gemini API key for real AI   |

Without `GEMINI_API_KEY`, the AI runs in demo mode with realistic pre-built responses.

---

## Build for Production

### Backend
```bash
cd rural-healthcare-backend
mvn clean package -DskipTests
java -jar target/rural-1.0.0.jar
```

### Frontend
```bash
cd rural-healthcare-frontend
npm run build
# Output in dist/ — serve with nginx or any static host
```
