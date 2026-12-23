#!/usr/bin/env node
'use strict';

const http = require('node:http');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const DEFAULT_ENV_PATH = path.join(REPO_ROOT, 'server', '.env');
const DEPLOY_SCRIPT = path.join(__dirname, 'deploy.sh');
const MAX_BODY_BYTES = 1024 * 1024; // 1 MB max GitHub webhook payload

/**
 * Parse key=value pairs from a dotenv file without mutating process.env globally.
 * Supports quoted values and ignores comments/blank lines.
 * @param {string} content
 * @returns {Record<string, string>}
 */
function parseEnvContent(content) {
  const result = {};
  const lines = String(content || '').split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;

    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    result[key] = value;
  }

  return result;
}

/**
 * Load webhook configuration from root .env (if present) merged with process.env.
 * @param {string} [envPath]
 * @returns {Record<string, string>}
 */
function loadConfig(envPath = process.env.ENV_FILE || DEFAULT_ENV_PATH) {
  let fileEnv = {};
  try {
    if (fs.existsSync(envPath)) {
      fileEnv = parseEnvContent(fs.readFileSync(envPath, 'utf8'));
    }
  } catch {
    fileEnv = {};
  }

  return {
    ...fileEnv,
    ...Object.fromEntries(
      Object.entries(process.env).filter(([, v]) => v !== undefined)
    ),
  };
}

/**
 * Check if a client IP belongs to loopback or a private RFC1918 Docker bridge subnet.
 * Ensures public traffic cannot hit the host listener directly; only local/Nginx proxy passes.
 * @param {string | undefined} remoteAddress
 * @returns {boolean}
 */
function isAllowedSourceIp(remoteAddress) {
  if (!remoteAddress) return false;
  const addr = remoteAddress.startsWith('::ffff:')
    ? remoteAddress.slice(7)
    : remoteAddress;

  if (addr === '127.0.0.1' || addr === '::1') return true;

  const octets = addr.split('.').map(Number);
  if (
    octets.length !== 4 ||
    octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)
  ) {
    return false;
  }

  // 10.0.0.0/8, 172.16.0.0/12 (Docker bridge networks), 192.168.0.0/16
  if (octets[0] === 10) return true;
  if (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) return true;
  if (octets[0] === 192 && octets[1] === 168) return true;

  return false;
}

/**
 * Constant-time HMAC-SHA256 verification for GitHub X-Hub-Signature-256 header.
 * @param {string} secret
 * @param {Buffer} rawBody
 * @param {string | undefined} signatureHeader
 * @returns {boolean}
 */
function verifyGitHubSignature(secret, rawBody, signatureHeader) {
  if (!secret || !signatureHeader || typeof signatureHeader !== 'string') {
    return false;
  }

  if (!signatureHeader.startsWith('sha256=')) {
    return false;
  }

  const expected =
    'sha256=' +
    crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const receivedBuf = Buffer.from(signatureHeader.trim(), 'utf8');

  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

/**
 * Send JSON HTTP response cleanly.
 */
function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

/**
 * Read request body up to MAX_BODY_BYTES.
 */
function readRequestBody(req, maxBytes = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;

    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        req.destroy();
        reject(Object.assign(new Error('Payload too large'), { statusCode: 413 }));
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

/**
 * Default deploy runner executing deploy/deploy.sh safely without shell interpolation.
 */
function defaultTriggerDeploy(logPath) {
  return new Promise((resolve) => {
    const logStream = fs.createWriteStream(logPath, { flags: 'a' });
    const startLine = `[${new Date().toISOString()}] Triggering deployment script...`;
    console.log(`[webhook] ${startLine}`);
    logStream.write(`\n${startLine}\n`);

    const child = spawn('/bin/bash', [DEPLOY_SCRIPT], {
      cwd: REPO_ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    child.stdout.pipe(logStream, { end: false });
    child.stderr.pipe(logStream, { end: false });

    child.on('close', (code) => {
      const doneLine = `[${new Date().toISOString()}] Deployment exited with code ${code}`;
      console.log(`[webhook] ${doneLine}`);
      logStream.write(`${doneLine}\n`);
      logStream.end();
      resolve(code === 0);
    });

    child.on('error', (err) => {
      const errLine = `[${new Date().toISOString()}] Deployment spawn error: ${err.message}`;
      console.error(`[webhook] ${errLine}`);
      logStream.write(`${errLine}\n`);
      logStream.end();
      resolve(false);
    });
  });
}

/**
 * Create the GitHub Webhook HTTP server with pluggable config loader & deploy trigger for testability.
 * @param {object} [options]
 * @returns {http.Server}
 */
function createWebhookServer(options = {}) {
  const getConfig = options.getConfig || (() => loadConfig(options.envPath));
  const triggerDeploy =
    options.triggerDeploy ||
    (() =>
      defaultTriggerDeploy(
        options.logPath || path.join(REPO_ROOT, 'deploy', 'deploy.log')
      ));

  let isDeploying = false;
  let pendingDeploy = false;

  const scheduleDeploy = () => {
    if (isDeploying) {
      pendingDeploy = true;
      return { started: false, queued: true };
    }

    isDeploying = true;

    const runLoop = async () => {
      try {
        await triggerDeploy();
      } finally {
        if (pendingDeploy) {
          pendingDeploy = false;
          await runLoop();
        } else {
          isDeploying = false;
        }
      }
    };

    void runLoop();
    return { started: true, queued: false };
  };

  return http.createServer(async (req, res) => {
    const config = getConfig();
    const allowPublic =
      String(config.WEBHOOK_ALLOW_PUBLIC || 'false').toLowerCase() === 'true';

    if (!allowPublic && !isAllowedSourceIp(req.socket?.remoteAddress)) {
      return sendJson(res, 403, { error: 'Forbidden source address' });
    }

    const requestPath = (req.url || '/').split('?')[0];

    if (req.method === 'GET' && requestPath === '/hooks/health') {
      return sendJson(res, 200, {
        status: 'ok',
        deploying: isDeploying,
        queued: pendingDeploy,
      });
    }

    if (req.method !== 'POST' || requestPath !== '/hooks/deploy') {
      return sendJson(res, 404, { error: 'Not found' });
    }

    const secret = (config.GITHUB_WEBHOOK_SECRET || '').trim();
    if (!secret || secret.startsWith('replace_with_')) {
      return sendJson(res, 500, {
        error: 'GITHUB_WEBHOOK_SECRET is not configured in server/.env',
      });
    }

    let rawBody;
    try {
      rawBody = await readRequestBody(req);
    } catch (err) {
      return sendJson(res, err.statusCode || 400, { error: err.message });
    }

    const signature = req.headers['x-hub-signature-256'];
    if (!verifyGitHubSignature(secret, rawBody, signature)) {
      return sendJson(res, 401, { error: 'Invalid webhook signature' });
    }

    const event = String(req.headers['x-github-event'] || '').toLowerCase();
    if (event === 'ping') {
      console.log('[webhook] Valid ping event received.');
      return sendJson(res, 200, { ok: true, event: 'ping', message: 'pong' });
    }

    if (event !== 'push') {
      return sendJson(res, 200, {
        ignored: true,
        reason: `Unhandled event: ${event || 'unknown'}`,
      });
    }

    let payload = {};
    try {
      payload = JSON.parse(rawBody.toString('utf8') || '{}');
    } catch {
      return sendJson(res, 400, { error: 'Malformed JSON payload' });
    }

    const deployBranch = (config.DEPLOY_BRANCH || 'main').trim();
    const expectedRef = `refs/heads/${deployBranch}`;

    if (payload.ref !== expectedRef) {
      return sendJson(res, 200, {
        ignored: true,
        reason: `Branch mismatch (received ${payload.ref || 'none'}, expected ${expectedRef})`,
      });
    }

    const status = scheduleDeploy();
    console.log(
      `[webhook] Accepted push to ${deployBranch} (${payload.after || 'unknown'}), started=${status.started}, queued=${status.queued}`
    );
    return sendJson(res, 202, {
      accepted: true,
      branch: deployBranch,
      commit: payload.after || null,
      ...status,
    });
  });
}

if (require.main === module) {
  const config = loadConfig();
  const port = Number(config.WEBHOOK_PORT) || 9000;
  // Bind all interfaces by default so Docker Nginx reaches host.docker.internal;
  // public callers are blocked by isAllowedSourceIp + host UFW firewall.
  const host = (config.WEBHOOK_HOST || '0.0.0.0').trim();
  const server = createWebhookServer();

  server.listen(port, host, () => {
    console.log(
      `[webhook] Listening on ${host}:${port} (POST /hooks/deploy, private/loopback only)`
    );
  });
}

module.exports = {
  parseEnvContent,
  loadConfig,
  isAllowedSourceIp,
  verifyGitHubSignature,
  createWebhookServer,
};
