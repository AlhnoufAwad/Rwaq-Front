import { defineConfig } from "vite";
import fs from "node:fs";
import path from "node:path";
import { APP, GALLERY } from "./src/order.js";

const root = import.meta.dirname;
const src = f => path.join(root, "src", f);

/* يدمج ملفات src/ بالترتيب داخل دالة واحدة، مثل ما كانت المنصة بالضبط */
export function bundle(files) {
  return '(function(){"use strict";\n' +
    files.map(f => `\n/* ═══ src/${f} ═══ */\n` + fs.readFileSync(src(f), "utf8")).join("") +
    "\n})();";
}

function rawaq() {
  const all = [...new Set([...APP, ...GALLERY])].map(src);
  return {
    name: "rawaq-bundle",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        return html
          .replace(/<!-- RAWAQ:APP[^>]*-->/, () => `<script>${bundle(APP)}</script>`)
          .replace(/<!-- RAWAQ:GALLERY[^>]*-->/, () => `<script>${bundle(GALLERY)}</script>`);
      },
    },
    configureServer(server) {
      server.watcher.add(all);
      server.watcher.on("change", f => {
        if (all.includes(path.resolve(f))) server.ws.send({ type: "full-reload" });
      });
    },
  };
}

// base: "./" عشان يشتغل على GitHub Pages داخل مجلد المستودع
export default defineConfig({
  base: "./",
  plugins: [rawaq()],
  build: {
    rollupOptions: {
      input: {
        main: path.join(root, "index.html"),
        gallery: path.join(root, "src/ui/gallery.html"),
      },
    },
  },
});
