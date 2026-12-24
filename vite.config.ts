import path from "path"
import { copyFileSync, existsSync } from "fs"
import { defineConfig, type Plugin } from "vite"
import react from "@vitejs/plugin-react"

/** Copy index.html → 404.html so GitHub Pages supports client-side routing */
function spaFallback(): Plugin {
  return {
    name: "spa-fallback",
    closeBundle() {
      const index = path.resolve(__dirname, "dist/index.html")
      const fallback = path.resolve(__dirname, "dist/404.html")
      if (existsSync(index)) copyFileSync(index, fallback)
    },
  }
}

export default defineConfig({
  base: process.env.GITHUB_PAGES === "true" ? "/anchr/" : "/",
  plugins: [react(), spaFallback()],
  build: {
    rollupOptions: {
      input: {
        app: path.resolve(__dirname, "index.html"),
        landing: path.resolve(__dirname, "landing/index.html"),
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
