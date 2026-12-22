import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const pages = ["index", "login", "signup", "admin", "blog", "blog-post"];

export default defineConfig({
  base: "/react-portfolio/",
  plugins: [react()],
  build: {
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        assetFileNames: "assets/[name][extname]"
      },
      input: Object.fromEntries(
        pages.map((page) => [page, resolve(process.cwd(), `${page}.html`)])
      )
    }
  }
});
