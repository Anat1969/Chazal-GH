import { defineConfig } from 'vite';
import { execSync } from 'node:child_process';
let sha = (process.env.VERCEL_GIT_COMMIT_SHA || '').slice(0, 7);
if (!sha) { try { sha = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { sha = 'מקומי'; } }
export default defineConfig({ base: './', define: { __SHA__: JSON.stringify(sha) } });
