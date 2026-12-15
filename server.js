'use strict';

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { askAI, MindDoKeyError } = require('./server/askAI');

const publicDir = path.resolve(__dirname, 'public');
const port = Number(process.env.PORT || 3000);
const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

function sendJson(response, status, data) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(data));
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = '';
    request.on('data', (chunk) => {
      body += chunk;
      if (body.length > 10_000) reject(new Error('Request is too large.'));
    });
    request.on('end', () => resolve(body));
    request.on('error', reject);
  });
}

function serveFile(request, response) {
  const requested = request.url === '/' ? '/index.html' : request.url;
  const filePath = path.resolve(publicDir, `.${requested.split('?')[0]}`);
  if (!filePath.startsWith(publicDir)) {
    response.writeHead(403);
    response.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(404);
      response.end('Not found');
      return;
    }
    const extension = path.extname(filePath);
    response.writeHead(200, { 'Content-Type': contentTypes[extension] || 'application/octet-stream' });
    response.end(content);
  });
}

const server = http.createServer(async (request, response) => {
  if (request.url === '/api/ask' && request.method === 'POST') {
    try {
      const body = JSON.parse(await readBody(request));
      const answer = await askAI(body.question);
      sendJson(response, 200, { answer });
    } catch (error) {
      if (error instanceof MindDoKeyError) {
        sendJson(response, 502, { error: error.message });
      } else {
        sendJson(response, 502, { error: 'The AI could not answer right now. Please check your internet connection.' });
      }
    }
    return;
  }

  if (request.method === 'GET') {
    serveFile(request, response);
    return;
  }

  response.writeHead(405);
  response.end('Method not allowed');
});

server.listen(port, () => {
  console.log(`Sparkling Flush is running at http://localhost:${port}`);
});
