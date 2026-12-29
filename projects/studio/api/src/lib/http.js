const SERVICE_HEADERS = { "X-Dakinis-Service": "dakinis-studio-api" };

/** Error con código HTTP; `payload` se envía tal cual al cliente. */
export class HttpError extends Error {
  /** @param {number} status @param {string} error @param {string} [message] @param {object} [extra] */
  constructor(status, error, message, extra) {
    super(message || error);
    this.status = status;
    this.payload = { error, ...(message ? { message } : {}), ...extra };
  }
}

export function sendJson(res, body, status = 200) {
  if (status === 204) {
    res.writeHead(204, SERVICE_HEADERS);
    res.end();
    return;
  }
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    ...SERVICE_HEADERS,
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(payload),
    "Cache-Control": "no-store",
  });
  res.end(payload);
}

const MAX_BODY = 8 * 1024 * 1024;

export async function parseJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    // Se descarta el exceso sin cortar, para que el cliente reciba el 413 y no un reset.
    if (size > MAX_BODY * 8) req.destroy();
    else if (size > MAX_BODY) chunks.length = 0;
    else chunks.push(chunk);
  }
  if (size > MAX_BODY) throw new HttpError(413, "payload_too_large");
  if (!size) return {};
  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "bad_request", "JSON no válido");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "bad_request", "se esperaba un objeto JSON");
  }
  return body;
}
