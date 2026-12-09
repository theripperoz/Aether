const crypto = require("crypto");

const DEFAULT_USER = "Ripper";
const DEFAULT_PASS = "Mask2011";
const TOKEN_SECRET = process.env.ADMIN_TOKEN_SECRET || "AETHER_SERVER_AUTH_SECRET_2026";

function signToken(payloadObj) {
const payloadB64 = Buffer.from(JSON.stringify(payloadObj)).toString("base64url");
const sig = crypto
.createHmac("sha256", TOKEN_SECRET)
.update(payloadB64)
.digest("base64url");
return ${payloadB64}.${sig};
}

exports.handler = async (event) => {
const headers = {
"Access-Control-Allow-Origin": "*",
"Access-Control-Allow-Headers": "Content-Type, Authorization",
"Access-Control-Allow-Methods": "POST, OPTIONS",
"Content-Type": "application/json"
};

if (event.httpMethod === "OPTIONS") {
return { statusCode: 200, headers, body: "" };
}

if (event.httpMethod !== "POST") {
return {
statusCode: 405,
headers,
body: JSON.stringify({ ok: false, error: "Method not allowed" })
};
}

try {
const body = JSON.parse(event.body || "{}");
const username = String(body.username || "").trim();
const password = String(body.password || "");

const expectedUser = String(process.env.ADMIN_USER || DEFAULT_USER).trim();
const expectedPass = String(process.env.ADMIN_PASS || DEFAULT_PASS);

const userMatches = username.toLowerCase() === expectedUser.toLowerCase();
const passMatches = password === expectedPass;

if (!userMatches || !passMatches) {
  return {
    statusCode: 401,
    headers,
    body: JSON.stringify({ ok: false, error: "Invalid credentials" })
  };
}

const exp = Date.now() + 30 * 60 * 1000;
const token = signToken({ user: expectedUser, exp });

return {
  statusCode: 200,
  headers,
  body: JSON.stringify({
    ok: true,
    user: expectedUser,
    token,
    exp
  })
};
} catch (err) {
return {
statusCode: 400,
headers,
body: JSON.stringify({ ok: false, error: err.message || "Bad request" })
};
}
};
