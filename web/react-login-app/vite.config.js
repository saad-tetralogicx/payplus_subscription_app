import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import dotenv from "dotenv";

// Load environment variables from .env file
dotenv.config();

export default defineConfig({
  server: {
    port: 5174, // Change to any available port
  },
  plugins: [react()],
  base: process.env.VITE_BASE_URL || "/",
});
