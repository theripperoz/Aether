exports.handler = async (event) => {
const headers = {
"Access-Control-Allow-Origin": "*",
"Access-Control-Allow-Headers": "Content-Type, Authorization",
"Access-Control-Allow-Methods": "GET, PUT, OPTIONS",
"Content-Type": "application/json"
};

if (event.httpMethod === "OPTIONS") {
return { statusCode: 200, headers, body: "" };
}

const binId = process.env.JSONBIN_BIN_ID;
const masterKey = process.env.JSONBIN_MASTER_KEY;

if (!binId || !masterKey) {
return {
statusCode: 500,
headers,
body: JSON.stringify({ ok: false, error: "Missing JSONBIN_BIN_ID or JSONBIN_MASTER_KEY" })
};
}

const url = "https://api.jsonbin.io/v3/b/" + binId;

try {
if (event.httpMethod === "GET") {
const res = await fetch(url + "/latest", {
headers: { "X-Master-Key": masterKey }
});
const data = await res.json();
return { statusCode: res.status, headers, body: JSON.stringify(data) };
}

if (event.httpMethod === "PUT") {
  const incoming = JSON.parse(event.body || "{}");
  const res = await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-Master-Key": masterKey
    },
    body: JSON.stringify(incoming)
  });
  const data = await res.json();
  return { statusCode: res.status, headers, body: JSON.stringify({ ok: res.ok, data }) };
}

return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };
} catch (err) {
return {
statusCode: 500,
headers,
body: JSON.stringify({ ok: false, error: err.message || "Sync failed" })
};
}
};
