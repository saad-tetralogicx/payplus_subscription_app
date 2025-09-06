import { defineConfig } from "vite";
import shopify from "vite-plugin-shopify";
import react from "@vitejs/plugin-react";
import cssInjectedByJsPlugin from "vite-plugin-css-injected-by-js";

export default defineConfig({
  build: {
    outDir: "./frontend/build",
    emptyOutDir: true,
  },
  plugins: [
    shopify({
      themeRoot: "extensions/checkout-block-subscription-widget",
    }),
    react(),
    cssInjectedByJsPlugin(),
  ],
});
