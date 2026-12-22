import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative asset paths keep the game loading correctly on GitHub Pages
// even when the repository name contains punctuation.
export default defineConfig({ plugins: [react()], base: "./" });
