import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig, type Plugin } from 'vite';

// Publish the embedded SVG under a local HTTP(S) URL so the demo exercises
// exactly the same strict URL validation as a real friend-link application.
const avatarData = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" rx="20" fill="#dceacb"/><circle cx="66" cy="26" r="11" fill="#e5ad60"/><path d="M8 77 34 31 51 57 64 41 88 77Z" fill="#36736c"/><path d="M8 77 34 57 52 77Z" fill="#79a49a"/></svg>');
const avatarSvg = decodeURIComponent(avatarData.slice(avatarData.indexOf(',') + 1));

function sampleAvatar(): Plugin {
  return {
    name: 'friend-link-demo-avatar',
    configureServer(server) {
      server.middlewares.use('/sample-avatar.svg', (_request, response) => {
        response.setHeader('Content-Type', 'image/svg+xml');
        response.end(avatarSvg);
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sample-avatar.svg', source: avatarSvg });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [svelte(), sampleAvatar()],
});
