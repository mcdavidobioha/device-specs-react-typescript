import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import sirv from 'sirv';
import { handleApi } from './engine/http.ts';

const client = sirv(fileURLToPath(new URL('../client/', import.meta.url)));
const host = process.env.HOST || '0.0.0.0';
const port = Number(process.env.PORT || 8000);

createServer((request, response) => {
  const path = request.url?.split('?')[0];
  if (path === '/api' || path === '/api/' || path === '/health') {
    void handleApi(request, response);
    return;
  }

  client(request, response, () => {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found.');
  });
}).listen(port, host, () => console.log(`Device Specs listening on ${host}:${port}`));
