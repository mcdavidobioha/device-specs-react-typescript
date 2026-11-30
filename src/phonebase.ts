export type Model = { title: string; slug: string };
export type SpecSheet = {
  title: string;
  image: string | null;
  groups: Record<string, Record<string, string>>;
};

const endpoint = import.meta.env.VITE_PHONEBASE_API_URL
  || 'http://127.0.0.1:8000/core/controllers/lib/index.php';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown) {
  if (typeof value !== 'string') return '';
  const template = document.createElement('template');
  template.innerHTML = value.replace(/<br\s*\/?>/gi, '\n');
  return template.content.textContent?.trim() ?? '';
}

async function request(name: 'brands' | 'query' | 'slug', value: string, signal: AbortSignal) {
  const url = new URL(endpoint, window.location.href);
  url.searchParams.set(name, value);
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.any([signal, AbortSignal.timeout(60_000)]),
  });
  if (!response.ok) throw new Error(`Phonebase returned HTTP ${response.status}.`);
  const result: unknown = await response.json();
  if (!isRecord(result)) throw new Error('Phonebase returned an invalid response.');
  return result;
}

export async function loadBrands(signal: AbortSignal) {
  const result = await request('brands', '1', signal);
  if (result.status !== 'success' || !Array.isArray(result.data)) {
    throw new Error('Brand suggestions are unavailable.');
  }
  return [...new Set(result.data.filter(isRecord).map((brand) => text(brand.title)).filter(Boolean))];
}

export async function searchModels(query: string, signal: AbortSignal): Promise<Model[]> {
  const result = await request('query', query, signal);
  if (result.status === 'error') return [];
  if (result.status !== 'success' || !Array.isArray(result.data)) {
    throw new Error('Phonebase returned an invalid model list.');
  }
  const models = new Map<string, Model>();
  for (const entry of result.data.filter(isRecord)) {
    if (typeof entry.slug !== 'string' || !entry.slug) continue;
    models.set(entry.slug, { slug: entry.slug, title: text(entry.title) || entry.slug });
  }
  return [...models.values()];
}

export async function loadSpec(slug: string, signal: AbortSignal): Promise<SpecSheet> {
  const result = await request('slug', slug, signal);
  const title = text(result.title);
  if (result.status !== 'success' || !title || !isRecord(result.data)) {
    throw new Error('Phone specifications are unavailable.');
  }
  const groups = Object.fromEntries(Object.entries(result.data).flatMap(([name, group]) => {
    // Current PHP responses use objects. Accept lists of row objects as well.
    const entries = (Array.isArray(group) ? group : [group]).filter(isRecord);
    const rows = entries.flatMap((entry) => Object.entries(entry)
      .filter(([, value]) => typeof value === 'string')
      .map(([label, value]) => [label, text(value)]));
    return rows.length ? [[name, Object.fromEntries(rows)]] : [];
  }));
  if (!Object.keys(groups).length) throw new Error('Phonebase returned an empty spec sheet.');
  const image = typeof result.img === 'string' && /^(https:\/\/|\/\/)/i.test(result.img)
    ? result.img : null;
  return { title, image, groups };
}
