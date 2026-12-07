import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  preview: {
    allowedHosts: [
      "reasonable-flexibility-production-ae5da809.up.railway.app"
    ]
  }
});
