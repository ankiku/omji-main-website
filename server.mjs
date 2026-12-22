import { handler } from './dist/server/entry.mjs';
import http from 'http';

const port = process.env.PORT || 3000;
const server = http.createServer((req, res) => {
  const url = req.url || '';
  if (url.startsWith('/_astro/') || url.startsWith('/images/webp/')) {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  }
  handler(req, res);
});

server.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
