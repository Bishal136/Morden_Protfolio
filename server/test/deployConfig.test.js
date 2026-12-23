const assert = require('node:assert');
const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const {
  parseEnvContent,
  loadConfig,
  isAllowedSourceIp,
  verifyGitHubSignature,
  createWebhookServer,
} = require(path.resolve(__dirname, '../../deploy/webhook-server.js'));

const {
  sendRefreshTokenCookie,
  clearRefreshTokenCookie,
} = require('../src/utils/generateToken');

function requestJson(port, method, reqPath, headers = {}, body = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: reqPath,
        method,
        headers,
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try {
            json = JSON.parse(text);
          } catch {
            json = text;
          }
          resolve({ status: res.statusCode, headers: res.headers, body: json });
        });
      }
    );

    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

function signPayload(secret, payloadBuf) {
  return (
    'sha256=' + crypto.createHmac('sha256', secret).update(payloadBuf).digest('hex')
  );
}

async function runTests() {
  console.log('Running Deployment Config, Proxy & Webhook Security Test Suite...');

  // 1. Express trust proxy + dynamic DOMAIN CORS
  const prevDomain = process.env.DOMAIN;
  process.env.DOMAIN = 'portfolio.example.com';
  delete require.cache[require.resolve('../src/app')];
  const app = require('../src/app');

  assert.strictEqual(app.get('trust proxy'), 1, 'Express must trust first Nginx proxy');

  const appServer = await new Promise((resolve) => {
    const srv = app.listen(0, '127.0.0.1', () => resolve(srv));
  });

  try {
    const { port } = appServer.address();
    const resHttpsOrigin = await requestJson(port, 'GET', '/api/health', {
      Origin: 'https://portfolio.example.com',
    });
    assert.strictEqual(
      resHttpsOrigin.headers['access-control-allow-origin'],
      'https://portfolio.example.com'
    );

    const resWwwOrigin = await requestJson(port, 'GET', '/api/health', {
      Origin: 'https://www.portfolio.example.com',
    });
    assert.strictEqual(
      resWwwOrigin.headers['access-control-allow-origin'],
      'https://www.portfolio.example.com'
    );
  } finally {
    await new Promise((resolve) => appServer.close(resolve));
    if (prevDomain === undefined) delete process.env.DOMAIN;
    else process.env.DOMAIN = prevDomain;
  }

  // 2. Proxy-aware Refresh Token cookie options
  const prevNodeEnv = process.env.NODE_ENV;
  const prevCookieSecure = process.env.COOKIE_SECURE;
  const prevSameSite = process.env.COOKIE_SAME_SITE;

  try {
    process.env.NODE_ENV = 'production';
    process.env.COOKIE_SECURE = 'auto';
    process.env.COOKIE_SAME_SITE = 'lax';

    let capturedCookie = null;
    const mockRes = {
      cookie: (_name, _val, opts) => {
        capturedCookie = opts;
      },
      clearCookie: (_name, opts) => {
        capturedCookie = opts;
      },
    };

    // HTTPS behind Nginx proxy
    sendRefreshTokenCookie(mockRes, 'tok-1', {
      secure: false,
      headers: { 'x-forwarded-proto': 'https' },
    });
    assert.strictEqual(capturedCookie.httpOnly, true);
    assert.strictEqual(capturedCookie.secure, true);
    assert.strictEqual(capturedCookie.sameSite, 'lax');

    // HTTP initial boot before Certbot
    sendRefreshTokenCookie(mockRes, 'tok-2', {
      secure: false,
      headers: { 'x-forwarded-proto': 'http' },
    });
    assert.strictEqual(capturedCookie.secure, false);
    assert.strictEqual(capturedCookie.sameSite, 'lax');

    // SameSite=none on insecure HTTP gets safely downgraded to 'lax'
    process.env.COOKIE_SAME_SITE = 'none';
    clearRefreshTokenCookie(mockRes, {
      secure: false,
      headers: { 'x-forwarded-proto': 'http' },
    });
    assert.strictEqual(capturedCookie.secure, false);
    assert.strictEqual(capturedCookie.sameSite, 'lax');

    // SameSite=none on HTTPS remains 'none'
    clearRefreshTokenCookie(mockRes, {
      secure: false,
      headers: { 'x-forwarded-proto': 'https' },
    });
    assert.strictEqual(capturedCookie.secure, true);
    assert.strictEqual(capturedCookie.sameSite, 'none');
  } finally {
    process.env.NODE_ENV = prevNodeEnv;
    if (prevCookieSecure === undefined) delete process.env.COOKIE_SECURE;
    else process.env.COOKIE_SECURE = prevCookieSecure;
    if (prevSameSite === undefined) delete process.env.COOKIE_SAME_SITE;
    else process.env.COOKIE_SAME_SITE = prevSameSite;
  }

  // 3. Env parser, default server/.env loader & Source IP allowlist
  const parsed = parseEnvContent('# comment\nDOMAIN="demo.com"\nPORT=5000\nEMPTY=\n');
  assert.deepStrictEqual(parsed, { DOMAIN: 'demo.com', PORT: '5000', EMPTY: '' });

  const defaultConfig = loadConfig();
  assert.strictEqual(typeof defaultConfig, 'object');
  const exampleConfig = loadConfig(path.resolve(__dirname, '../.env.example'));
  assert.strictEqual(exampleConfig.WEBHOOK_PORT, '9000');
  assert.strictEqual(exampleConfig.DEPLOY_BRANCH, 'main');

  assert.strictEqual(isAllowedSourceIp('127.0.0.1'), true);
  assert.strictEqual(isAllowedSourceIp('::ffff:127.0.0.1'), true);
  assert.strictEqual(isAllowedSourceIp('172.18.0.4'), true);
  assert.strictEqual(isAllowedSourceIp('10.0.0.5'), true);
  assert.strictEqual(isAllowedSourceIp('8.8.8.8'), false);
  assert.strictEqual(isAllowedSourceIp('172.32.0.1'), false);

  // 3b. Bash deploy/load-env.sh regression guard (&, $, ?, quotes, CRLF in MONGO_URI)
  const loadEnvScript = path.resolve(__dirname, '../../deploy/load-env.sh');
  const tmpEnvPath = path.join(os.tmpdir(), `portfolio-env-test-${process.pid}.env`);
  const expectedMongoUri =
    'mongodb://apps_user:p@ss$123@db.example.com:27017/portfolio?authSource=admin&tls=true';
  fs.writeFileSync(
    tmpEnvPath,
    `# test\r\nMONGO_URI=${expectedMongoUri}\r\nDOMAIN="example.com"\r\nEMPTY=\r\n`
  );
  try {
    const out = execFileSync(
      'bash',
      [
        '-c',
        `set -euo pipefail; source "$1"; load_env_file "$2"; printf '%s|%s|%s' "$MONGO_URI" "$DOMAIN" "\${EMPTY:-none}"`,
        '--',
        loadEnvScript,
        tmpEnvPath,
      ],
      { encoding: 'utf8' }
    );
    assert.strictEqual(out, `${expectedMongoUri}|example.com|none`);
  } finally {
    fs.unlinkSync(tmpEnvPath);
  }

  // 4. GitHub Webhook HTTP Server & HMAC-SHA256 verification + coalesced deploy queue
  const secret = 'test_super_secret_webhook_token_123456';
  let activeConfig = {
    GITHUB_WEBHOOK_SECRET: secret,
    DEPLOY_BRANCH: 'main',
  };
  let deployCount = 0;
  let releaseFirstDeploy;
  const firstDeployGate = new Promise((resolve) => {
    releaseFirstDeploy = resolve;
  });

  const webhookServer = createWebhookServer({
    getConfig: () => activeConfig,
    triggerDeploy: async () => {
      deployCount += 1;
      if (deployCount === 1) {
        await firstDeployGate;
      }
      return true;
    },
  });

  await new Promise((resolve) => webhookServer.listen(0, '127.0.0.1', resolve));

  try {
    const { port } = webhookServer.address();

    // Missing/invalid signature rejected with 401
    const pushBody = Buffer.from(
      JSON.stringify({ ref: 'refs/heads/main', after: 'abc123' })
    );
    const invalidSigRes = await requestJson(
      port,
      'POST',
      '/hooks/deploy',
      {
        'Content-Type': 'application/json',
        'X-GitHub-Event': 'push',
        'X-Hub-Signature-256': 'sha256=' + '0'.repeat(64),
      },
      pushBody
    );
    assert.strictEqual(invalidSigRes.status, 401);
    assert.strictEqual(deployCount, 0);

    // Valid ping succeeds cleanly
    const pingBody = Buffer.from(JSON.stringify({ zen: 'Keep it logically awesome.' }));
    const pingRes = await requestJson(
      port,
      'POST',
      '/hooks/deploy',
      {
        'Content-Type': 'application/json',
        'X-GitHub-Event': 'ping',
        'X-Hub-Signature-256': signPayload(secret, pingBody),
      },
      pingBody
    );
    assert.strictEqual(pingRes.status, 200);
    assert.strictEqual(pingRes.body.message, 'pong');
    assert.strictEqual(deployCount, 0);

    // Valid push to non-deploy branch is ignored
    const otherBranchBody = Buffer.from(JSON.stringify({ ref: 'refs/heads/dev' }));
    const otherRes = await requestJson(
      port,
      'POST',
      '/hooks/deploy',
      {
        'Content-Type': 'application/json',
        'X-GitHub-Event': 'push',
        'X-Hub-Signature-256': signPayload(secret, otherBranchBody),
      },
      otherBranchBody
    );
    assert.strictEqual(otherRes.status, 200);
    assert.strictEqual(otherRes.body.ignored, true);
    assert.strictEqual(deployCount, 0);

    // Two rapid valid pushes to main coalesce safely into sequential runs
    const validPushHeaders = {
      'Content-Type': 'application/json',
      'X-GitHub-Event': 'push',
      'X-Hub-Signature-256': signPayload(secret, pushBody),
    };
    const push1 = await requestJson(port, 'POST', '/hooks/deploy', validPushHeaders, pushBody);
    assert.strictEqual(push1.status, 202);
    assert.strictEqual(push1.body.started, true);

    const push2 = await requestJson(port, 'POST', '/hooks/deploy', validPushHeaders, pushBody);
    assert.strictEqual(push2.status, 202);
    assert.strictEqual(push2.body.queued, true);

    releaseFirstDeploy();
    await new Promise((r) => setTimeout(r, 50));
    assert.strictEqual(deployCount, 2, 'Queued follow-up deploy must run sequentially');

    // Placeholder secret returns 500
    activeConfig = { GITHUB_WEBHOOK_SECRET: 'replace_with_32_byte_random_webhook_secret' };
    const placeholderRes = await requestJson(
      port,
      'POST',
      '/hooks/deploy',
      validPushHeaders,
      pushBody
    );
    assert.strictEqual(placeholderRes.status, 500);
    assert.strictEqual(verifyGitHubSignature(secret, pushBody, signPayload(secret, pushBody)), true);
  } finally {
    await new Promise((resolve) => webhookServer.close(resolve));
  }

  console.log('✓ All deployment proxy, cookie, and HMAC webhook checks passed.');
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
