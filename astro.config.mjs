// @ts-check

import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "astro/config"
import react from "@astrojs/react"

import db from "@astrojs/db"

import sitemap from "@astrojs/sitemap"

// https://astro.build/config
export default defineConfig({
  site: "https://safari.com",
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [react(), db(), sitemap()],
})
