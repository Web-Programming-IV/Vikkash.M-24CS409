require('dotenv').config();

const cors = require('cors');
const express = require('express');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');

const app = express();
const port = Number(process.env.PORT) || 5000;

if (!process.env.MONGO_URI) {
  console.error('MONGO_URI is required. Add it to the server .env file.');
  process.exit(1);
}

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET is required and must contain at least 32 characters.');
  process.exit(1);
}

if (!process.env.JWT_EXPIRES_IN) {
  console.error('JWT_EXPIRES_IN is required. For example, set it to 1h.');
  process.exit(1);
}

app.use(cors());
app.use(express.json({ limit: '10kb' }));
app.use('/api/auth', authRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  console.error(error);
  return res.status(500).json({ message: 'An unexpected server error occurred.' });
});

async function startServer() {
  await connectDB();
  app.listen(port, () => {
    console.log(`SmartRoom authentication API is listening on port ${port}.`);
  });
}

startServer().catch((error) => {
  console.error('Unable to start the authentication API:', error.message);
  process.exitCode = 1;
});
