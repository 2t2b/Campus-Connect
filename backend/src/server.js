app.use(
  cors({
    origin: [
      "https://campus-connect-si8k.onrender.com",
      "https://reasonable-flexibility-production-ae5da809.up.railway.app",
      "http://localhost:5173",
    ],
    credentials: true,
  })
);