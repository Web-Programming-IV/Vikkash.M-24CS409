# SmartRoom Cloud Deployment Notes

## Recommended student setup

1. MongoDB Atlas
   - Create a project and cluster.
   - Create a database user with read/write access limited to this application.
   - Add the backend hosting network range (or `0.0.0.0/0` only for temporary testing).
   - Copy the SRV connection string and set it as `MONGO_URI`.

2. Render backend
   - Create a Web Service from the GitHub repository.
   - Set root directory to `24CS409- Web Programming IV/EXP 10/server`.
   - Build command: `npm install`
   - Start command: `npm start`
   - Add `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `NODE_ENV=production`.
   - Verify `https://<backend>/api/health`.

3. Vercel frontend
   - Import the same GitHub repository.
   - Set root directory to `24CS409- Web Programming IV/EXP 10/client`.
   - Framework preset: Vite
   - Build command: `npm run build`
   - Output directory: `dist`
   - Set `VITE_API_URL=https://<backend>/api`.
   - Set `VITE_SOCKET_URL=https://<backend>`.

4. CORS
   - Set backend `CLIENT_URL` to the exact Vercel origin, such as `https://smartroom.vercel.app`.
   - Include preview origins only if required, separated by commas.

## Production verification

- Confirm the health endpoint reports `status: ok` and `database: connected`.
- Register a test account, create a room, add another registered account, and add an expense.
- Verify equal and unequal splits, payment updates, deletion, real-time room events, and analytics.
- Verify a non-member receives `404` or `403` for private room data.
- Run `npm test` in the backend and `npm run build` in the frontend.
- Check MongoDB Atlas for users, rooms, expenses, and activity records.
- Use the analytics indexes endpoint and query-plan endpoint to verify expense indexes.

## Go-live checklist
- Rotate secrets after testing.
- Do not store real credentials in repository files.
- Enable the smallest Atlas database-user privileges required.
- Confirm that only the public frontend and backend origins are allowed.
- Use environment variables for every deployment-specific value.
