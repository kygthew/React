import fs from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

function serviceWorkerPlugin() {
  return {
    name: "jobnet-service-worker",
    apply: "build",
    enforce: "post",
    generateBundle(_, bundle) {
      const files = Object.keys(bundle).filter((file) => !file.endsWith(".map") && file !== "index.html");
      const source = fs
        .readFileSync(new URL("./src/pwa/sw-template.js", import.meta.url), "utf8")
        .replace("__BUILD_ID__", Date.now().toString(36))
        .replace("self.__PRECACHE_FILES__", JSON.stringify(files));
      this.emitFile({ type: "asset", fileName: "sw.js", source });
    },
  };
}

export default defineConfig({
  plugins: [react(), serviceWorkerPlugin()],
});
