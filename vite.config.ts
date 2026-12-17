import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import type { IncomingMessage, ServerResponse } from 'node:http';
import aiHandler from './api/ai';

function localAiApiPlugin(geminiApiKey: string): Plugin {
  return {
    name: 'local-ai-api',
    configureServer(server) {
      server.middlewares.use('/api/ai', (req: IncomingMessage, res: ServerResponse) => {
        if (geminiApiKey && !process.env.GEMINI_API_KEY) {
          process.env.GEMINI_API_KEY = geminiApiKey;
        }

        const chunks: Buffer[] = [];
        req.on('data', (chunk: Buffer) => chunks.push(chunk));
        req.on('end', async () => {
          let parsedBody: unknown = {};
          const raw = Buffer.concat(chunks).toString('utf8');
          if (raw) {
            try {
              parsedBody = JSON.parse(raw);
            } catch {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Invalid JSON request body' }));
              return;
            }
          }

          const vercelRes = {
            status(code: number) {
              res.statusCode = code;
              return this;
            },
            json(data: unknown) {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(data));
            },
          };

          await aiHandler({ method: req.method, body: parsedBody }, vercelRes);
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), tailwindcss(), localAiApiPlugin(env.GEMINI_API_KEY ?? '')],
  };
});
