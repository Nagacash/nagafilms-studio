import { usdToCredits } from '@/lib/pricing';
import {
  t2iModels,
  i2iModels,
  t2vModels,
  i2vModels,
  v2vModels,
  lipsyncModels,
} from '../packages/studio/src/models.js';

const MUAPI_MODELS_URL = 'https://api.muapi.ai/api/v1/models';
const CACHE_TTL_MS = 60 * 60 * 1000;

/** @type {{ fetchedAt: number, models: object[] } | null} */
let cache = null;

// Studio endpoints that muapi lists (and prices) under another name.
const PRICE_AS = {
  'seedance-v2.0-t2v': 'seedance-2-t2v',
  'seedance-v2.0-i2v': 'seedance-2-i2v',
  'seedance-v2.0-extend': 'seedance-2-extend',
  'sd-2-vip-omni-reference-1080p': 'seedance-2-vip-omni-reference-1080p',
  'bytedance-seedream-edit-v4': 'bytedance-seedream-v4-edit',
  'midjourney-v7-text-to-image': 'midjourney-v7',
  'midjourney-v7-image-to-image': 'midjourney-v7',
  'midjourney-v7-style-reference': 'midjourney-v7',
  'midjourney-v7-omni-reference': 'midjourney-v7',
};

/** Live muapi endpoints with no published price: never generate, we cannot charge for them. */
export const UNPRICED_ENDPOINTS = new Set([
  'reve-text-to-image',
  'reve-image-edit',
  'seedream-5.0',
  'seedream-5.0-edit',
  'hf-soul-image-to-image',
  'higgsfield-soul-image-to-image',
  'hf-dop-image-to-video',
  'higgsfield-dop-image-to-video',
  'midjourney-v7-image-to-video',
]);

const STATIC_BY_ID = new Map();
for (const m of [
  ...t2iModels,
  ...i2iModels,
  ...t2vModels,
  ...i2vModels,
  ...v2vModels,
  ...lipsyncModels,
]) {
  STATIC_BY_ID.set(m.id, m);
}

export const STUDIO_CATEGORIES = {
  t2i: { muapi: 'Text to Image' },
  i2i: { muapi: 'Image to Image' },
  t2v: { muapi: 'Text to Video' },
  i2v: { muapi: 'Image to Video' },
  v2v: { muapi: 'Video to Video' },
  lipsync: {
    muapi: 'Audio to Video',
    filter: (m) =>
      /lip|sync|avatar|omnihuman|talk|infinitetalk|latent-sync|creatify|speech-to-video|wan2\.2-speech/i.test(
        `${m.name} ${m.description || ''}`
      ),
  },
};

function endpointSlug(endpoint) {
  if (!endpoint) return null;
  return endpoint.replace(/^\/api\/v1\//, '').replace(/^\//, '');
}

function titleCase(slug) {
  return slug
    .replace(/[-_.]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function normalizeMuApiModel(raw) {
  const id = raw.name;
  const staticMeta = STATIC_BY_ID.get(id);
  const costUsd = raw.dynamic_pricing ? raw.cost ?? null : raw.cost ?? null;

  return {
    id,
    name: staticMeta?.name || titleCase(id),
    description: staticMeta?.description || raw.description || '',
    category: raw.category,
    family: raw.family || staticMeta?.family || null,
    costUsd,
    costCredits: usdToCredits(costUsd),
    dynamicPricing: Boolean(raw.dynamic_pricing),
    endpoint: endpointSlug(raw.endpoint) || id,
    estimateEndpoint: raw.estimate_endpoint || null,
    hasStaticMeta: Boolean(staticMeta),
  };
}

async function fetchLiveCatalog() {
  const now = Date.now();
  if (cache && now - cache.fetchedAt < CACHE_TTL_MS) {
    return cache.models;
  }

  const res = await fetch(MUAPI_MODELS_URL, { next: { revalidate: 3600 } });
  if (!res.ok) {
    throw new Error(`MuAPI models fetch failed: ${res.status}`);
  }

  const data = await res.json();
  const models = (data.models || []).map(normalizeMuApiModel);
  cache = { fetchedAt: now, models };
  return models;
}

function isHiddenStudioModel(m) {
  const hay = `${m?.id || ''} ${m?.name || ''} ${m?.endpoint || ''} ${m?.description || ''}`.toLowerCase();
  return hay.includes('watermark-remover') || /remove watermarks/.test(hay);
}

export async function getStudioModels(category) {
  const config = STUDIO_CATEGORIES[category];
  if (!config) {
    throw new Error(`Unknown category: ${category}`);
  }

  const all = await fetchLiveCatalog();
  let filtered = all.filter((m) => m.category === config.muapi);
  if (config.filter) filtered = filtered.filter(config.filter);
  // Only expose models we can run with verified static metadata (endpoint, fields, controls).
  filtered = filtered.filter((m) => m.hasStaticMeta && !isHiddenStudioModel(m));

  filtered.sort((a, b) => a.name.localeCompare(b.name));

  return {
    category,
    models: filtered,
    total: filtered.length,
    cachedAt: cache?.fetchedAt ? new Date(cache.fetchedAt).toISOString() : null,
    source: 'muapi',
  };
}

/** Default input values from the studio's static model definition, used to quote a request that omits them. */
export function getStaticModelDefaults(modelId) {
  const id = String(modelId);
  const meta = STATIC_BY_ID.get(id) || [...STATIC_BY_ID.values()].find((m) => m.endpoint === id);
  const out = {};
  for (const [key, spec] of Object.entries(meta?.inputs || {})) {
    if (spec && spec.default !== undefined) out[key] = spec.default;
  }
  return out;
}

/** Look up live (or cached) pricing for a model id / endpoint slug. */
export async function getModelPricing(modelId) {
  if (!modelId) return null;
  const id = String(modelId);
  try {
    const all = await fetchLiveCatalog();
    const hit =
      all.find((m) => m.id === id) ||
      all.find((m) => m.endpoint === id) ||
      all.find((m) => m.id === (PRICE_AS[id] || [...STATIC_BY_ID.values()].find((s) => s.endpoint === id)?.id)) ||
      all.find((m) => m.endpoint?.endsWith(`/${id}`));
    if (hit) {
      return {
        id: hit.id,
        costUsd: hit.costUsd,
        costCredits: hit.costCredits,
        dynamicPricing: hit.dynamicPricing,
        estimateEndpoint: hit.estimateEndpoint,
      };
    }
  } catch {
    // Without the live list we cannot tell what a model costs; callers must not guess.
    return { id, costUsd: null, costCredits: null, dynamicPricing: false, catalogDown: true };
  }
  const staticMeta = STATIC_BY_ID.get(id);
  if (!staticMeta) return null;
  return {
    id,
    costUsd: null,
    costCredits: null,
    dynamicPricing: false,
  };
}

/** Fallback when live catalog is unavailable — static lists only. */
export function getStaticFallback(category) {
  const map = {
    t2i: t2iModels,
    i2i: i2iModels,
    t2v: t2vModels,
    i2v: i2vModels,
    v2v: v2vModels,
    lipsync: lipsyncModels,
  };
  const list = (map[category] || []).filter((m) => !isHiddenStudioModel(m));
  return {
    category,
    models: list.map((m) => ({
      id: m.id,
      name: m.name,
      description: m.description || '',
      category,
      family: m.family || null,
      costUsd: null,
      costCredits: null,
      dynamicPricing: false,
      endpoint: m.endpoint || m.id,
      estimateEndpoint: null,
      hasStaticMeta: true,
    })),
    total: list.length,
    cachedAt: null,
    source: 'static',
  };
}
