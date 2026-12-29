// Shared helpers for the fake server. Later this file will call the real server.
export class ApiError extends Error {
  constructor(status, message, fields = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

export const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

// Return a copy, so a page can't change the mock data by accident.
export async function respond(body) {
  await delay();
  return structuredClone(body);
}

export async function fail(status, message, fields) {
  await delay();
  throw new ApiError(status, message, fields);
}

// Same key = same action: never save twice.
const saved = new Map();

export async function once(route, key, body, action) {
  if (!key) return fail(400, 'Idempotency key is missing');
  const id = `${route}:${key}`;
  const request = JSON.stringify(body);
  const old = saved.get(id);
  if (old) {
    if (old.request !== request) return fail(409, 'This key was used for a different request');
    return respond(old.response);
  }
  let response;
  try {
    response = action(); // no waiting here, so a double click can't slip in
  } catch (error) {
    await delay();
    throw error;
  }
  saved.set(id, { request, response });
  return respond(response);
}
