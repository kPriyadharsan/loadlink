# Environment Variables Migration Guide

This guide details how to configure the environment variables for LoadLink. The project is designed to be configured entirely through environment variables for development, staging, or production environments without changing any source code.

---

## 1. Backend Environment Setup

The FastAPI backend uses `pydantic-settings` to load configuration settings from system environment variables, falling back to a `.env` file in the `backend/` directory.

### Configuration Variables

| Variable Name | Description | Default Value (Development) |
|---|---|---|
| `MONGO_URI` | MongoDB Connection URI string. | `mongodb://localhost:27017` |
| `MONGODB_DB_NAME` | Target database name in MongoDB. | `loadlink` |
| `JWT_SECRET` | Secret key used to sign JWT authorization tokens. | `9a7c36a87b8d6f5c8e3d9201ba32c45e67f89012abcdef34567890abcdef1234` |
| `FRONTEND_URL` | Comma-separated list of allowed CORS origins. | `http://localhost:5173,http://127.0.0.1:5173` |

### Setting Up `.env`
1. Navigate to the `backend/` directory.
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Edit the `.env` file to customize parameters. For MongoDB Atlas:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/?appName=loadlink
   JWT_SECRET=<secure_random_hex_key>
   FRONTEND_URL=http://localhost:5173,http://127.0.0.1:5173
   ```

---

## 2. Frontend Environment Setup

The React frontend (built with Vite) uses environment files prefix-loaded with `VITE_`.

### Configuration Variables

| Variable Name | Description |
|---|---|
| `VITE_API_BASE_URL` | Base URL of the backend FastAPI server. |

### Environment Files

Vite automatically detects the mode (`development` or `production`) and loads the corresponding environment files:

1. **`.env.development`** (loaded during `npm run dev`):
   ```env
   VITE_API_BASE_URL=http://localhost:8000
   ```

2. **`.env.production`** (loaded during `npm run build` / production):
   ```env
   VITE_API_BASE_URL=https://api.loadlink.com
   ```

3. **`.env`** (local overrides, ignored in git):
   - You can create a local `.env` file in the `frontend/` directory to override values for your local environment:
     ```env
     VITE_API_BASE_URL=http://localhost:8000
     ```

---

## 3. Running Locally

### Start Backend:
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Start Frontend:
```bash
cd frontend
npm install
npm run dev
```
The application will automatically pick up the API URL from the Vite configuration environment.
