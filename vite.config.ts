import path from "path"
import { createHash } from "crypto"
import { copyFileSync, existsSync, readFileSync } from "fs"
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

/** Writes a service worker that keeps every built file, so the app opens offline. */
function offline(): Plugin {
  return {
    name: "offline",
    generateBundle(_, bundle) {
      const files = ["index.html", "manifest.webmanifest", "favicon.svg", "apple-touch-icon.png", ...Object.keys(bundle).filter((f) => /\.(js|css|woff2)$/.test(f))]
      const list = [...new Set(files)].sort()
      const version = createHash("sha1").update(list.join()).digest("hex").slice(0, 8)
      const source = readFileSync(path.resolve(__dirname, "src/sw.template.js"), "utf8")
        .replace("__VERSION__", version)
        .replace("__FILES__", JSON.stringify(list))
      this.emitFile({ type: "asset", fileName: "sw.js", source })
    },
  }
}

export default defineConfig({
  base: process.env.GITHUB_PAGES === "true" ? "/anchr/" : "/",
  plugins: [react(), offline(), spaFallback()],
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
