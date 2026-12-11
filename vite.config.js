import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Local stand-in for api/owid.js so the proxy fallback also works in `npm run dev`
      "/api/owid": {
        target: "https://ourworldindata.org",
        changeOrigin: true,
        headers: { "User-Agent": "Our World In Data data fetch/1.0" },
        rewrite: (p) =>
          `/grapher/${new URL(p, "http://x").searchParams.get("slug")}.csv?v=1&csvType=full&useColumnShortNames=true`,
      },
    },
  },
});
