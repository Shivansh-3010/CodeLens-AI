<div align="center">
  <img src="https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/bot.svg" width="100" height="100" alt="CodeLens AI Logo">
  <h1>CodeLens AI 🔍🤖</h1>
  <p><strong>A modern, production-grade AI-powered code review and developer workspace platform.</strong></p>
</div>

---

CodeLens AI is designed to behave like a senior software engineer by your side. It conducts deep architectural audits, highlights security vulnerabilities, and seamlessly helps you refactor your code in a beautiful, IDE-like interface.

Instead of being a simple chatbot wrapper, CodeLens AI provides a native IDE experience with Monaco Editor integrations, multi-file GitHub repository streaming, interactive Socratic explanations, and auto-generated test suites.

## ✨ Key Features

- **🔴 Real-Time WebSocket Live Review:** The flagship feature. Toggle "Live Review" on in the IDE to receive instant, zero-latency code reviews directly in the editor's margin as you type, powered by persistent STOMP WebSockets and debounced background AI scans.
- **🚀 Seamless GitHub Integration:** Connect directly to GitHub (with or without a Personal Access Token). The backend streams and parses full `.zip` repositories in-memory without downloading them to disk, extracting code files instantly for multi-file project analysis.
- **🔐 Bring-Your-Own-Key (BYOK) & System Defaults:** Run free, unlimited reviews locally using **Ollama**, or leverage cloud models via personal/system-wide API keys. Supports **OpenAI (GPT-4o)**, **Google Gemini (3.5 Flash/Pro)**, **Anthropic Claude (3.5 Sonnet)**, and **Ollama**.
- **💻 Interactive Online IDE:** Native integration with Monaco Editor provides a rich code review environment with syntax highlighting, inline diffs, and context-aware hover tooltips.
- **🛠️ AI Auto-Fix & Diff Viewer:** Accept AI-suggested refactors directly into your codebase with one-click inline diff merging.
- **🛡️ Deep Security & Clean Code Audits:** Identifies SQL injection, OWASP Top 10 vulnerabilities, SOLID violations, and suggests design patterns.
- **📊 Developer Telemetry Dashboard:** Get real-time aggregated insights on code health, security scores, and clean code metrics across your organization.
- **🧪 Test Case & Documentation Generator:** Instantly synthesize JUnit 5 / Jest / PyTest test harnesses and comprehensive JavaDoc / JSDoc architectural documentation.

---

## 🏗️ Technology Stack

| Frontend | Backend | Infrastructure |
|----------|---------|----------------|
| **React 19** & TypeScript | **Java 21** & Spring Boot 3 | **Docker** & Docker Compose |
| **Vite** (Build Tool) | Spring Security (JWT) | **PostgreSQL** (Persistent Data) |
| **Zustand** (State Management) | Spring WebSockets & STOMP | **Redis** (Session & Caching) |
| **Tailwind CSS** | Spring Data JPA (Hibernate) | **Nginx** (Reverse Proxy) |
| **Monaco Editor** | Maven (Build Tool) | REST APIs |

---

## 🚀 Quick Start (Docker Compose)

The easiest way to run the entire CodeLens AI platform is using Docker Compose. This spins up the Postgres database, Redis cache, Java backend, and React frontend automatically with persistent storage.

### Prerequisites
- [Docker](https://www.docker.com/products/docker-desktop/) installed and running.

### Instructions

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd "CodeLens AI"
   ```

2. **Run with Docker Compose:**
   ```bash
   docker-compose up --build -d
   ```

3. **Access the application:**
   - **Frontend UI**: `http://localhost:3000`
   - **Backend API Gateway**: `http://localhost:8080`

4. **Default Administrator Login**:
   We ship with an auto-bootstrapped admin account.
   - **Email**: `shivanshdeshwal55555@gmail.com`
   - **Password**: `change_me`
   *(You can change this in the `.env` or `application.yml` file)*

---

## ⚙️ Configuration & Environment

### Admin Setup & BYOK Model
Administrators can log in and visit the **System Settings** page to set up global AI API keys. 
By default, the platform will use these global keys. However, CodeLens uses a **BYOK (Bring Your Own Key)** architecture, allowing standard users to supply their own personal keys under their "Settings" tab, bypassing the global quota. Admins have zero quotas.

### Local Ollama Integration
To run local models entirely offline and for free:
1. Install [Ollama](https://ollama.ai).
2. Pull a model: `ollama run llama3` (or `codellama`, `mistral`).
3. Ensure Ollama is running locally at `http://localhost:11434`.
4. CodeLens AI will route to Ollama automatically when selected in the IDE dropdown.

---

## 🛠️ Local Development Setup

If you prefer to run the services individually for active development:

### 1. Database & Cache Services
CodeLens AI requires **PostgreSQL** (port 5432) and **Redis** (port 6379). You can spin these up using the provided `docker-compose.yml` by running:
```bash
docker-compose up postgres redis -d
```

### 2. Backend (Spring Boot)
Requires **Java 21** and Maven.
```bash
cd backend
./mvnw clean install -DskipTests
./mvnw spring-boot:run
```
*The backend runs on `http://localhost:8080`.*

### 3. Frontend (React/Vite)
Requires **Node.js 20+**.
```bash
cd frontend
npm install
npm run dev
```
*The frontend runs on `http://localhost:5173` (proxied to the backend).*

---

## 📄 License
This project is proprietary and built as a comprehensive portfolio capstone.

---
<div align="center">
  <i>Built with ❤️ for developers who love clean, secure code.</i>
</div>
