import http from 'node:http';
import https from 'node:https';

const TARGET = 'https://smus-gts.ru';
const PORT = 8090;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type, Accept',
  'Access-Control-Allow-Methods': 'GET,POST,PATCH,PUT,DELETE,OPTIONS',
};

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, cors);
    res.end();
    return;
  }

  const url = new URL(req.url ?? '/', TARGET);
  const headers = { ...req.headers, host: 'smus-gts.ru' };
  delete headers.origin;
  delete headers.referer;

  const proxy = https.request(
    url,
    { method: req.method, headers },
    (upstream) => {
      res.writeHead(upstream.statusCode ?? 502, { ...upstream.headers, ...cors });
      upstream.pipe(res);
    },
  );
  proxy.on('error', (error) => {
    res.writeHead(502, { 'Content-Type': 'application/json', ...cors });
    res.end(JSON.stringify({ detail: error.message }));
  });
  req.pipe(proxy);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`SMUS web proxy http://127.0.0.1:${PORT} -> ${TARGET}`);
});
