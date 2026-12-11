/// <reference types="vitest" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { createReadStream, statSync } from "node:fs";
import { resolve, extname, sep } from "node:path";

const MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  svg: "image/svg+xml",
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      // ローカル開発時に data/images/ を /images/ として配信する。
      // 本番は VITE_IMAGE_BASE_URL (Cloudflare R2) を使うためビルドには影響しない。
      name: "local-images",
      configureServer(server) {
        const imageRoot = resolve(process.cwd(), "data/images");
        server.middlewares.use("/images", (req, res, next) => {
          // 開発サーバーは portless 経由で LAN からも届くので、".." で data/images の外を読ませない
          let filePath: string;
          try {
            const { pathname } = new URL(req.url ?? "/", "http://localhost");
            filePath = resolve(imageRoot, `.${decodeURIComponent(pathname)}`);
          } catch {
            next();
            return;
          }
          if (!filePath.startsWith(imageRoot + sep)) {
            next();
            return;
          }
          try {
            if (statSync(filePath).isFile()) {
              const ext = extname(filePath).slice(1).toLowerCase();
              res.setHeader("Content-Type", MIME[ext] ?? "application/octet-stream");
              res.setHeader("Cache-Control", "public, max-age=3600");
              createReadStream(filePath).pipe(res);
              return;
            }
          } catch {
            /* ファイルが存在しない場合は next() へ */
          }
          next();
        });
      },
    },
  ],
  server: {
    port: Number(process.env.PORT) || 5173,
  },
  test: {
    globals: true,
    environment: "node",
    setupFiles: ["./src/testSetup.ts"],
    // .claude/worktrees はエージェント作業用の一時ワークツリーで、gitの管理外だが
    // vitestの既定excludeには含まれないため、素朴なコピーが二重に収集されてしまう
    exclude: ["**/node_modules/**", "**/.claude/**"],
  },
});
