import { sign } from 'node:crypto';

const tokenUrl = 'https://oauth2.googleapis.com/token';
const sheetsScope = 'https://www.googleapis.com/auth/spreadsheets';
let connection;

function encode(value) {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

async function requestAccessToken({ client_email: email, private_key: key }) {
  const issuedAt = Math.floor(Date.now() / 1000);
  const unsigned = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({
    iss: email,
    scope: sheetsScope,
    aud: tokenUrl,
    iat: issuedAt,
    exp: issuedAt + 3600,
  })}`;
  const signature = sign('RSA-SHA256', Buffer.from(unsigned), key).toString('base64url');
  const response = await fetch(tokenUrl, {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${signature}`,
    }),
    signal: AbortSignal.timeout(7000),
  });
  if (!response.ok) throw new Error(`Google OAuth rejected the credentials (HTTP ${response.status}).`);
  const { access_token: token, expires_in: lifetime } = await response.json();
  if (typeof token !== 'string' || !token || !Number.isFinite(lifetime) || lifetime <= 0) {
    throw new Error('Google OAuth returned an invalid access token response.');
  }
  return { token, expiresAt: Date.now() + lifetime * 1000 };
}

function getAccessToken(credentialsJson) {
  if (connection?.credentialsJson !== credentialsJson) {
    const credentials = JSON.parse(credentialsJson);
    if (credentials?.type !== 'service_account' || !credentials.client_email || !credentials.private_key) {
      throw new Error('Google Sheets requires a service-account JSON credential.');
    }
    connection = { credentialsJson, credentials };
  }

  const current = connection;
  if (current.accessToken?.expiresAt > Date.now() + 60_000) return current.accessToken.token;
  current.pending ??= requestAccessToken(current.credentials)
    .then(result => {
      current.accessToken = result;
      return result.token;
    })
    .finally(() => { current.pending = null; });
  return current.pending;
}

export async function appendEnquiryToSheet({ spreadsheetId, credentialsJson, tab }, enquiry) {
  if (!/^[a-zA-Z0-9_-]{10,}$/.test(spreadsheetId)) throw new Error('Google Sheets ID is invalid.');
  const token = await getAccessToken(credentialsJson);
  const range = encodeURIComponent(`'${tab.replace(/'/g, "''")}'!A:J`);
  const endpoint = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}:append`;
  const response = await fetch(`${endpoint}?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      majorDimension: 'ROWS',
      values: [[
        enquiry.id, enquiry.receivedAt, enquiry.name, enquiry.company, enquiry.email,
        enquiry.phone, enquiry.type, enquiry.interest, enquiry.message, 'New',
      ]],
    }),
    signal: AbortSignal.timeout(7000),
  });
  if (!response.ok) throw new Error(`Google Sheets rejected the append (HTTP ${response.status}).`);
  const result = await response.json();
  if (result.updates?.updatedRows !== 1) throw new Error('Google Sheets did not confirm an appended row.');
}
