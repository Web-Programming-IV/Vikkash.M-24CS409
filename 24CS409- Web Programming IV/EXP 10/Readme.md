# EXPERIMENT 10 - Cloud Deployment of SmartRoom

## Aim
Deploy an independently runnable SmartRoom MERN application with authentication, room management, expense CRUD, equal and unequal splitting, payment status, real-time updates, MongoDB aggregation reports, and cloud-ready configuration.

## Project structure
- `client/` - React + Vite frontend
- `server/` - Express, Mongoose, JWT, Socket.IO backend
- `deployment/` - platform setup and verification notes

## Local setup

### Backend
```powershell
cd "C:\Users\vikka\OneDrive\Desktop\vikproject\Vikkash.M-24CS409\24CS409- Web Programming IV\EXP 10\server"
npm install
Copy-Item .env.example .env
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, and `NODE_ENV` in `server/.env`.

Start the API:
```powershell
npm start
```

### Frontend
```powershell
cd "C:\Users\vikka\OneDrive\Desktop\vikproject\Vikkash.M-24CS409\24CS409- Web Programming IV\EXP 10\client"
npm install
Copy-Item .env.example .env
npm run dev
```

Set `VITE_API_URL` to the deployed API URL plus `/api` and `VITE_SOCKET_URL` to the deployed API origin.

## Production configuration

Backend environment variables:
- `MONGO_URI`: MongoDB Atlas connection string
- `JWT_SECRET`: cryptographically random secret of at least 32 characters
- `CLIENT_URL`: comma-separated deployed frontend origins
- `PORT`: hosting-provider port
- `NODE_ENV=production`

Frontend environment variables:
- `VITE_API_URL`
- `VITE_SOCKET_URL`

Never commit `.env`, database credentials, JWT secrets, screenshots containing secrets, or connection logs.

## Verification
```powershell
cd "..\server"
npm test
npm start

Invoke-RestMethod "http://localhost:5000/api/health"
```

Build the frontend:
```powershell
cd "..\client"
npm run build
npm run preview
```

## Main API areas
- `GET /api/health`
- `/api/auth`
- `/api/rooms`
- `/api/expenses`
- `/api/analytics`

Room and expense endpoints require a JWT and enforce room membership. MongoDB expense indexes are created from the Expense model at startup.

## Output
The following screenshot shows the deployable SmartRoom frontend running locally for final interface verification.

![Local SmartRoom deployment interface](Output/01-local-deployment-interface.png)

Cloud deployment evidence is not claimed here because no MongoDB Atlas account, hosting credentials, or live deployment URL was provided.

## Result
The complete SmartRoom MERN application was prepared as an independently manageable cloud deployment project with environment-based configuration, health checks, authentication, room and expense APIs, real-time Socket.IO support, analytics, and production build scripts.

## Date of Submission
26/12/2026
