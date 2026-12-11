import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// Separate build: does not replace the main application's vite.config.ts.
export default defineConfig({
    plugins: [react(), tailwindcss()],
    base: "./",
    publicDir: false,
    build: {
        outDir: fromRoot("./dist-scorm"),
        emptyOutDir: true,
        sourcemap: false,
        cssCodeSplit: false,
        lib: {
            entry: fromRoot("./src/features/scorm/player/export/export-entry.tsx"),
            name: "FathomScormPlayer",
            formats: ["iife"],
            fileName: () => "player.js",
            cssFileName: "styles"
        },
        rollupOptions: {
            // Bundle React and every player dependency. Do not externalize React.
            output: { inlineDynamicImports: true }
        }
    }
});
