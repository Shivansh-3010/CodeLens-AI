# CodeLens AI 🔍🤖

CodeLens AI is a modern, production-grade AI-powered code review and developer workspace platform. Designed to behave like a senior software engineer, it conducts deep architectural audits, highlights security vulnerabilities, and seamlessly helps developers refactor code. 

Instead of being a simple chatbot wrapper, CodeLens AI provides a native IDE experience with Monaco Editor integrations, multi-file project analysis, interactive socratic explanations, and auto-generated test suites.

---

## ✨ Key Features

- **Bring-Your-Own-Key (BYOK) & System Defaults**: Run free, unlimited reviews locally using **Ollama**, or leverage cloud models via personal/system-wide API keys. Supports **OpenAI (GPT-4o)**, **Google Gemini (2.5 Flash)**, **Anthropic Claude (3.5 Sonnet)**, and **Ollama**.
- **Interactive Online IDE**: Native integration with Monaco Editor provides a rich code review environment.
- **AI Auto-Fix & Diff Viewer**: Accept AI-suggested refactors directly into your codebase with one-click inline diff merging.
- **Deep Security & Clean Code Audits**: Identifies SQL injection, OWASP Top 10 vulnerabilities, SOLID violations, and suggests design patterns.
- **Holistic Project Code Audits**: Upload full `.zip` or `.jar` project archives for parallelized, multi-file code reviews and dependency checks.
- **Developer Telemetry Dashboard**: Get real-time aggregated insights on code health, security scores, and clean code metrics.
- **Test Case & Documentation Generator**: Instantly synthesize JUnit 5 / Jest / PyTest test harnesses and comprehensive JavaDoc / JSDoc architectural documentation.
- **Command Palette (`Ctrl+Shift+P`)**: Blazing-fast navigation and workflow execution for power users.

---

## 🏗️ Technology Stack

**Frontend:**
- React 18, TypeScript, Vite
- Zustand (State Management)
- Tailwind CSS (Styling)
- Monaco Editor (Code Editing)
- Lucide React (Icons)
- React Router (Navigation)

**Backend:**
- Java 21, Spring Boot 3
- Spring Security (JWT Authentication)
- Spring Data JPA (Hibernate)
- PostgreSQL (Primary Database)
- Redis (Session Caching & Rate Limiting)
- Maven (Build Tool)

**Infrastructure:**
- Docker & Docker Compose
- Nginx (Reverse Proxy & Frontend Host)

---

## 🚀 Quick Start (Docker Compose)

The easiest way to run the entire CodeLens AI platform is using Docker Compose. This spins up the Postgres database, Redis cache, Java backend, and React frontend automatically.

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
   - **Frontend UI**: `http://localhost:3000` (or `http://localhost`)
   - **Backend API Gateway**: `http://localhost:8080`

4. **Default Login**:
   Create a new account from the login screen to get started.

---

## 🛠️ Local Development Setup

If you prefer to run the services individually for active development:

### 1. Database & Cache Services
Ensure you have local instances (or Docker containers) for PostgreSQL and Redis running on their default ports (`5432` and `6379`).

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

## ⚙️ Configuration & Environment

### Admin Setup
Administrators can log in and visit the **System Settings** page (via the command palette or top menu) to set up global AI API keys. 
By default, the platform will use these global keys if a standard user has not supplied their own personal keys.

### Ollama Integration
To run local models entirely offline:
1. Install [Ollama](https://ollama.ai).
2. Pull a model: `ollama run llama3` (or `codellama`, `mistral`, etc.).
3. Ensure Ollama is running locally at `http://localhost:11434`.
4. CodeLens AI will route to Ollama automatically when selected.

---

## 📄 License
This project is proprietary and built as a comprehensive portfolio capstone.

---
*Built with ❤️ for developers who love clean, secure code.*
