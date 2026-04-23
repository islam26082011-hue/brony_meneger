import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/brony_meneger/", // Добавь эту строку! Название твоего репозитория
});
