/**
 * Open WebUI's API and its sign-in, for the end-to-end suites: 0.14.2 and later
 * sign a browser in with cookies only, older releases with a token.
 *
 *   const { api, signIn } = require('../open-webui.js')('http://127.0.0.1:3000');
 */
const http = require('http');
const https = require('https');

module.exports = (BASE) => {
  // Through node's http module, not fetch: fetch sends Sec-Fetch-Mode, which
  // newer Open WebUI takes for a browser and answers with cookies and a
  // same-origin check instead of a bearer token. Each request has a connection
  // of its own: Open WebUI closes one left idle for 5 seconds, and a suite that
  // is busy just then would send the next request into it ("socket hang up")
  function api(method, url, body, token) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    const data = body === undefined ? undefined : JSON.stringify(body);
    if (data !== undefined) headers['Content-Length'] = Buffer.byteLength(data);
    const target = new URL(BASE + url);
    return new Promise((resolve, reject) => {
      const req = (target.protocol === 'https:' ? https : http).request(target, { method, headers, agent: false }, (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try { json = JSON.parse(text); } catch (e) { /* not JSON */ }
          resolve({ status: res.statusCode, json, text });
        });
      });
      req.on('error', reject);
      if (data !== undefined) req.write(data);
      req.end();
    });
  }

  // Each token's account, so a browser can sign in as it
  const ACCOUNTS = new Map();

  // Newer Open WebUI signs browsers in with cookies only (and refreshes them on
  // every load), and drops a token left in localStorage. Older releases have no
  // browser refresh route and read the token from localStorage.
  async function detectCookieSessions() {
    const res = await api('POST', '/api/v1/auths/sessions/refresh/browser', {});
    return res.status !== 404 && res.status !== 405;
  }

  // The device cookie each account's last browser sign-in left behind
  const DEVICES = new Map();

  // Signs a browser in as Open WebUI's own sign-in page does. Each browser needs
  // its own sign-in: every page load rotates the refresh cookie, and a rotated
  // one used again from another browser ends the session. Open WebUI allows 15
  // sign-ins per account in 3 minutes, but counts a browser that brings a known
  // device cookie on its own, so each sign-in brings the last one's cookie, as a
  // returning browser would. A 429 still waits for room.
  async function signInBrowser(context, account) {
    const signinUrl = new URL(BASE + '/api/v1/auths/signin');
    const deadline = Date.now() + 4 * 60 * 1000;
    for (;;) {
      const device = DEVICES.get(account.email);
      if (device) await context.addCookies([{ ...device, domain: signinUrl.hostname, path: signinUrl.pathname }]);
      const res = await context.request.post(signinUrl.href, {
        headers: { Origin: BASE },
        data: { email: account.email, password: account.password },
        maxRetries: 2, // Playwright keeps connections, so this one can go into a closed one, see api()
      });
      if (res.ok()) {
        const fresh = (await context.cookies(signinUrl.href)).find((c) => c.name === 'device_cookie');
        if (fresh) DEVICES.set(account.email, { name: fresh.name, value: fresh.value });
        return;
      }
      if (res.status() !== 429 || Date.now() > deadline) throw new Error('Could not sign the browser in: ' + res.status());
      await new Promise((r) => setTimeout(r, 10000));
    }
  }

  async function signIn(account) {
    const res = await api('POST', '/api/v1/auths/signin', { email: account.email, password: account.password });
    if (res.status !== 200) return null;
    ACCOUNTS.set(res.json.token, account);
    return res.json.token;
  }

  // Puts new tokens in place of those about to run out, for a suite to ask
  // before each test. Since 0.14.2 a token lasts 15 minutes, less than the event
  // function's suite takes. Five minutes left are enough for any test. A sign-in
  // refused for now, as one too many, is tried again before the next.
  async function renew(tokens) {
    for (const [who, token] of Object.entries(tokens)) {
      const { exp } = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString());
      if (exp && exp * 1000 - Date.now() < 5 * 60 * 1000) tokens[who] = await signIn(ACCOUNTS.get(token)) || token;
    }
  }

  return { api, ACCOUNTS, detectCookieSessions, DEVICES, signInBrowser, signIn, renew };
};
