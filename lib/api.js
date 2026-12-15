function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-API-Key");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
}

function sendJson(res, status, body) {
  setCors(res);
  return res.status(status).json(body);
}

function handleOptions(req, res) {
  if (req.method !== "OPTIONS") return false;
  setCors(res);
  res.status(204).end();
  return true;
}

function requireMethod(req, res, method) {
  if (req.method === method) return true;
  sendJson(res, 405, {
    error: "method_not_allowed",
    message: `Use ${method} for this endpoint.`
  });
  return false;
}

function requireApiKey(req, res) {
  const configuredKey = process.env.DEMO_API_KEY;
  if (!configuredKey) return true;

  const suppliedKey = req.headers["x-api-key"];
  if (suppliedKey === configuredKey) return true;

  sendJson(res, 401, {
    error: "unauthorized",
    message: "Provide the configured demo key in the X-API-Key header."
  });
  return false;
}

function readBody(req) {
  if (!req.body) return {};
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

module.exports = {
  handleOptions,
  readBody,
  requireApiKey,
  requireMethod,
  sendJson
};
