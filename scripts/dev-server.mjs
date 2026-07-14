import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeEmployeeLocally, loadEmployeesFromDatabase } from './database.mjs';
import { callDifyWorkflow } from './dify-client.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const base = process.argv.includes('--dist') ? join(root, 'dist') : root;
const port = Number(process.env.PORT || 5173);

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml'
};

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

async function readRequestJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = Buffer.concat(chunks).toString('utf8');
  return body ? JSON.parse(body) : {};
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://127.0.0.1:${port}`);

    if (url.pathname === '/api/employees' && req.method === 'GET') {
      const employees = await loadEmployeesFromDatabase(root);
      sendJson(res, 200, {
        source: 'database',
        count: employees.length,
        employees
      });
      return;
    }

    if (url.pathname === '/api/analyze-employee' && req.method === 'POST') {
      const body = await readRequestJson(req);
      const employee = body.employee || body;
      console.log(`[api] analyze request: ${employee.name || employee.id || 'unknown employee'}`);
      try {
        const analysis = await callDifyWorkflow(employee, root);
        console.log(`[dify] success: ${employee.name || employee.id || 'unknown employee'} ${analysis.workflowRunId || ''}`);
        sendJson(res, 200, { source: analysis.source, analysis });
      } catch (error) {
        console.log(`[dify] fallback: ${employee.name || employee.id || 'unknown employee'} ${error.message}`);
        const analysis = analyzeEmployeeLocally(employee);
        sendJson(res, 200, {
          source: analysis.source,
          fallbackReason: error.message,
          analysis: {
            ...analysis,
            fallbackReason: error.message
          }
        });
      }
      return;
    }

    const pathname = decodeURIComponent(url.pathname);
    const requested = pathname === '/' ? '/index.html' : pathname;
    const filePath = normalize(join(base, requested));

    if (!filePath.startsWith(base)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    const content = await readFile(filePath);
    res.writeHead(200, { 'Content-Type': mime[extname(filePath)] || 'application/octet-stream' });
    res.end(content);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`Demo running at http://127.0.0.1:${port}`);
});
