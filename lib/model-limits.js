// What each provider endpoint accepts, read from muapi's OpenAPI spec, so an impossible request
// (e.g. 15s on a 12s model) is refused with a reason instead of failing after submission.
const SPEC_URL = 'https://api.muapi.ai/openapi.json';
const TTL_MS = 60 * 60 * 1000;
const CHECKED = ['duration', 'aspect_ratio', 'resolution'];
let cache = null;

/** Returns an error message for the first param outside the schema's limits, or null. */
export function limitError(properties, params) {
  for (const key of CHECKED) {
    const spec = properties?.[key];
    const value = params?.[key];
    if (!spec || value === undefined) continue;
    const allowed = spec.enum;
    if (allowed && !allowed.some((a) => String(a) === String(value))) {
      return `This model does not support ${key} ${value}. Allowed: ${allowed.join(', ')}.`;
    }
    const n = Number(value);
    if ((spec.minimum !== undefined && n < spec.minimum) || (spec.maximum !== undefined && n > spec.maximum)) {
      return `This model does not support ${key} ${value}. Allowed: ${spec.minimum} to ${spec.maximum}.`;
    }
  }
  return null;
}

export function requestProperties(spec, model) {
  const ref = spec?.paths?.[`/api/v1/${model}`]?.post?.requestBody?.content?.['application/json']?.schema?.$ref;
  return ref ? spec.components?.schemas?.[ref.split('/').pop()]?.properties : undefined;
}

/** Fails open: if the spec cannot be read, the provider stays the judge. */
export async function modelLimitError(model, params) {
  try {
    if (!cache || Date.now() - cache.at > TTL_MS) {
      const res = await fetch(SPEC_URL, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) return null;
      cache = { at: Date.now(), spec: await res.json() };
    }
    return limitError(requestProperties(cache.spec, model), params);
  } catch {
    return null;
  }
}
