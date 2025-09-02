// electron.vite.config.ts
import { join, resolve } from "path";
import { defineConfig, externalizeDepsPlugin } from "electron-vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { existsSync, mkdirSync, copyFileSync } from "fs";
var __electron_vite_injected_dirname = "D:\\ScarletFrame";
function copyBinaries() {
  return {
    name: "copy-binaries",
    closeBundle() {
      const outDir = join(__electron_vite_injected_dirname, "out");
      const resourcesDir = join(outDir, "resources");
      const binSrc = join(__electron_vite_injected_dirname, "resources", "bin");
      const binDest = join(resourcesDir, "bin");
      if (!existsSync(resourcesDir)) mkdirSync(resourcesDir, { recursive: true });
      if (!existsSync(binDest)) mkdirSync(binDest, { recursive: true });
      ["ffmpeg.exe", "ffprobe.exe"].forEach((file) => {
        const src = join(binSrc, file);
        const dest = join(binDest, file);
        if (existsSync(src)) {
          copyFileSync(src, dest);
          console.log(`\u2705 Copiado: ${file} -> ${dest}`);
        } else {
          console.warn(`\u26A0\uFE0F  No encontrado: ${src}`);
        }
      });
    }
  };
}
var electron_vite_config_default = defineConfig({
  main: {
    plugins: [externalizeDepsPlugin(), copyBinaries()]
  },
  preload: {
    plugins: [externalizeDepsPlugin()]
  },
  renderer: {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@renderer": resolve("src/renderer/src")
      }
    }
  }
});
export {
  electron_vite_config_default as default
};
