import assert from 'node:assert/strict';
import { generateKeyPairSync, verify } from 'node:crypto';
import { afterEach, test } from 'node:test';
import handler from './enquiries.js';

const originalEnvironment = {
  apiKey: process.env.RESEND_API_KEY,
  from: process.env.RESEND_FROM_EMAIL,
  to: process.env.ENQUIRY_TO_EMAIL,
  sheets: process.env.GOOGLE_SHEETS_SPREADSHEET_ID,
  credentials: process.env.GOOGLE_SHEETS_CREDENTIALS,
  tab: process.env.GOOGLE_SHEETS_TAB,
};
const originalFetch = globalThis.fetch;

afterEach(() => {
  if (originalEnvironment.apiKey === undefined) delete process.env.RESEND_API_KEY;
  else process.env.RESEND_API_KEY = originalEnvironment.apiKey;
  if (originalEnvironment.from === undefined) delete process.env.RESEND_FROM_EMAIL;
  else process.env.RESEND_FROM_EMAIL = originalEnvironment.from;
  if (originalEnvironment.to === undefined) delete process.env.ENQUIRY_TO_EMAIL;
  else process.env.ENQUIRY_TO_EMAIL = originalEnvironment.to;
  for (const [key, value] of [
    ['GOOGLE_SHEETS_SPREADSHEET_ID', originalEnvironment.sheets],
    ['GOOGLE_SHEETS_CREDENTIALS', originalEnvironment.credentials],
    ['GOOGLE_SHEETS_TAB', originalEnvironment.tab],
  ]) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  globalThis.fetch = originalFetch;
});

function createResponse() {
  return {
    statusCode: 0,
    headers: {},
    setHeader(name, value) {
      this.headers[name] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    },
  };
}

async function invoke({ method = 'POST', body, headers = {} } = {}) {
  const res = createResponse();
  await handler({ method, body, headers }, res);
  return res;
}

const validEnquiry = {
  name: 'Jordan Lee',
  company: 'Example Works',
  email: 'jordan@example.com',
  phone: '+1 555 0100',
  type: 'equipment',
  interest: 'CAT 320',
  message: 'Please share availability information.',
  website: '',
};

test('rejects methods other than POST', async () => {
  const response = await invoke({ method: 'GET' });
  assert.equal(response.statusCode, 405);
  assert.equal(response.headers.Allow, 'POST');
});

test('rejects invalid enquiry details before contacting the provider', async () => {
  const response = await invoke({ body: { ...validEnquiry, email: 'invalid' } });
  assert.equal(response.statusCode, 400);
});

test('reports when Resend has not been configured', async () => {
  delete process.env.RESEND_API_KEY;
  delete process.env.RESEND_FROM_EMAIL;
  delete process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  delete process.env.GOOGLE_SHEETS_CREDENTIALS;
  const response = await invoke({ body: validEnquiry });
  assert.equal(response.statusCode, 503);
});

test('sends a validated enquiry to the configured recipient', async () => {
  delete process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  delete process.env.GOOGLE_SHEETS_CREDENTIALS;
  process.env.RESEND_API_KEY = 'test-api-key';
  process.env.RESEND_FROM_EMAIL = 'Iron Crest <enquiries@example.com>';
  process.env.ENQUIRY_TO_EMAIL = 'sales@example.com';
  let sentRequest;
  globalThis.fetch = async (url, options) => {
    sentRequest = { url, options };
    return { ok: true, status: 200 };
  };

  const response = await invoke({ body: validEnquiry });
  const payload = JSON.parse(sentRequest.options.body);
  assert.equal(response.statusCode, 200);
  assert.equal(response.payload.message, 'Your enquiry was sent.');
  assert.equal(sentRequest.url, 'https://api.resend.com/emails');
  assert.equal(payload.to[0], 'sales@example.com');
  assert.equal(payload.reply_to, 'jordan@example.com');
  assert.match(payload.text, /CAT 320/);
});

const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });

function configureSheets(name) {
  delete process.env.RESEND_API_KEY;
  delete process.env.RESEND_FROM_EMAIL;
  process.env.GOOGLE_SHEETS_SPREADSHEET_ID = 'test-spreadsheet';
  process.env.GOOGLE_SHEETS_TAB = 'Web Enquiries';
  process.env.GOOGLE_SHEETS_CREDENTIALS = JSON.stringify({
    type: 'service_account',
    client_email: `${name}@example.iam.gserviceaccount.com`,
    private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }),
  });
}

test('signs Google OAuth, saves literal values, and succeeds with Sheets alone', async () => {
  configureSheets('sheets-only');
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, options });
    if (url === 'https://oauth2.googleapis.com/token') {
      const jwt = options.body.get('assertion');
      const [header, payload, signature] = jwt.split('.');
      const claims = JSON.parse(Buffer.from(payload, 'base64url').toString());
      assert.equal(claims.iss, 'sheets-only@example.iam.gserviceaccount.com');
      assert.equal(claims.scope, 'https://www.googleapis.com/auth/spreadsheets');
      assert.equal(claims.aud, url);
      assert.ok(verify('RSA-SHA256', Buffer.from(header + '.' + payload), publicKey, Buffer.from(signature, 'base64url')));
      return Response.json({ access_token: 'test-token', expires_in: 3600 });
    }
    return Response.json({ updates: { updatedRows: 1 } });
  };
  const first = await invoke({ body: { ...validEnquiry, message: '=1+1' } });
  const second = await invoke({ body: validEnquiry });
  assert.equal(first.statusCode, 200);
  assert.equal(second.statusCode, 200);
  assert.equal(requests.length, 3);
  const { url, options } = requests[1];
  assert.match(decodeURIComponent(new URL(url).pathname), /'Web Enquiries'!A:J:append$/);
  assert.equal(new URL(url).searchParams.get('valueInputOption'), 'RAW');
  assert.equal(options.headers.Authorization, 'Bearer test-token');
  const [[id, date, ...fields]] = JSON.parse(options.body).values;
  assert.match(id, /^[a-f\d-]{36}$/);
  assert.ok(!Number.isNaN(Date.parse(date)));
  assert.deepEqual(fields, ['Jordan Lee', 'Example Works', 'jordan@example.com', '+1 555 0100', 'equipment', 'CAT 320', '=1+1', 'New']);
  assert.notEqual(id, JSON.parse(requests[2].options.body).values[0][0]);
});

test('does not claim success or send email when Google Sheets rejects the append', async () => {
  configureSheets('sheets-failure');
  process.env.RESEND_API_KEY = 'test';
  process.env.RESEND_FROM_EMAIL = 'enquiries@example.com';
  let calls = 0;
  globalThis.fetch = async url => {
    calls++;
    return url.includes('oauth2.googleapis.com')
      ? Response.json({ access_token: 'test-token', expires_in: 3600 })
      : Response.json({}, { status: 403 });
  };
  const response = await invoke({ body: validEnquiry });
  assert.equal(response.statusCode, 502);
  assert.equal(calls, 2);
});

test('keeps a saved enquiry successful if optional email fails', async () => {
  configureSheets('email-failure');
  process.env.RESEND_API_KEY = 'test';
  process.env.RESEND_FROM_EMAIL = 'enquiries@example.com';
  let sheetId;
  let emailPayload;
  globalThis.fetch = async (url, options) => {
    if (url.includes('oauth2.googleapis.com')) return Response.json({ access_token: 'test-token', expires_in: 3600 });
    if (url.includes('sheets.googleapis.com')) {
      sheetId = JSON.parse(options.body).values[0][0];
      return Response.json({ updates: { updatedRows: 1 } });
    }
    emailPayload = JSON.parse(options.body);
    return Response.json({}, { status: 503 });
  };
  const response = await invoke({ body: validEnquiry });
  assert.equal(response.statusCode, 200);
  assert.ok(emailPayload.text.includes(sheetId));
});
