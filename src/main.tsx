import { useEffect, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { loadBrands, loadSpec, searchModels, type Model, type SpecSheet } from './phonebase';
import './styles.css';

const currentSlug = () => new URLSearchParams(window.location.search).get('q') ?? '';

function PhoneSearch({ onView }: { onView: (slug: string) => void }) {
  const [brands, setBrands] = useState<string[]>([]);
  const [brandsUnavailable, setBrandsUnavailable] = useState(false);
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState<{ query: string } | null>(null);
  const [models, setModels] = useState<Model[]>([]);
  const [model, setModel] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    const request = new AbortController();
    loadBrands(request.signal).then(setBrands).catch(() => {
      if (!request.signal.aborted) setBrandsUnavailable(true);
    });
    return () => request.abort();
  }, []);

  useEffect(() => {
    if (!search) return;
    const request = new AbortController();
    searchModels(search.query, request.signal).then((results) => {
      if (request.signal.aborted) return;
      setModels(results);
      setStatus(results.length ? `${results.length} models found.` : 'No models returned. Try another brand or model.');
    }).catch(() => {
      if (!request.signal.aborted) setStatus('Search is unavailable. Try again or include the manufacturer name.');
    });
    return () => request.abort();
  }, [search]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!query.trim()) return;
    setModels([]);
    setModel('');
    setStatus('Searching for phone models…');
    setSearch({ query: query.trim() });
  }

  return (
    <section className="hero">
      <div className="search-content">
        <h1>Phonebase</h1>
        <p>Find a phone and view its full specifications.</p>
        <form className="search-form" onSubmit={submit}>
          <label htmlFor="brand">Phone manufacturer or model</label>
          <div className="controls">
            <input id="brand" type="search" list="brands" value={query} required
              placeholder="Search Phone Manufacturer …" onChange={(event) => {
                setQuery(event.target.value);
                setSearch(null);
                setModels([]);
                setModel('');
                setStatus('');
              }} />
            <datalist id="brands">
              {brands.map((brand) => <option key={brand} value={brand} />)}
            </datalist>
            <button type="submit">Search</button>
          </div>
        </form>
        {brandsUnavailable && <p>Brand suggestions are unavailable. You can still type a search.</p>}
        <p role="status">{status}</p>
        {models.length > 0 && (
          <form className="search-form" onSubmit={(event) => {
            event.preventDefault();
            if (model) onView(model);
          }}>
            <label htmlFor="model">Select Phone Model</label>
            <div className="controls">
              <select id="model" value={model} onChange={(event) => setModel(event.target.value)} required>
                <option value="">Select Phone Model</option>
                {models.map(({ slug, title }) => <option key={slug} value={slug}>{title}</option>)}
              </select>
              <button disabled={!model}>View</button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

function ShareLinks() {
  const url = window.location.href;
  const encoded = encodeURIComponent(url);
  const [message, setMessage] = useState('');

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage('Link copied.');
    } catch {
      setMessage('Copy the address from your browser to share this phone.');
    }
  }

  return (
    <details className="share">
      <summary>Share</summary>
      <div>
        <button type="button" onClick={copy}>Copy link</button>
        <a href={`https://www.facebook.com/sharer/sharer.php?u=${encoded}`} target="_blank" rel="noreferrer">Facebook</a>
        <a href={`https://twitter.com/intent/tweet?url=${encoded}`} target="_blank" rel="noreferrer">X / Twitter</a>
        <a href={`https://api.whatsapp.com/send/?text=${encoded}`} target="_blank" rel="noreferrer">WhatsApp</a>
      </div>
      <p role="status">{message}</p>
    </details>
  );
}

function Specifications({ slug, onBack }: { slug: string; onBack: () => void }) {
  const [spec, setSpec] = useState<SpecSheet | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    loadSpec(slug, request.signal).then(setSpec).catch(() => {
      if (!request.signal.aborted) setError(true);
    });
    return () => request.abort();
  }, [slug, attempt]);

  const groups = spec?.groups;
  const capacities = [...(groups?.memory?.internal ?? '').matchAll(/\b(\d+\s*(?:GB|TB))(\s+RAM\b)?/gi)];
  const ram = [...new Set(capacities.filter((match) => match[2]).map((match) => match[1]))];
  const storage = [...new Set(capacities.filter((match) => !match[2]).map((match) => match[1]))];
  const highlights = [
    ['Processor', groups?.platform?.chipset || groups?.platform?.cpu],
    ['RAM', ram.join(', ')],
    ['Storage', storage.join(', ')],
    ['Display', groups?.display?.size],
    ['Camera', groups?.['main camera']?.quad || groups?.['main camera']?.triple ||
      groups?.['main camera']?.dual || groups?.['main camera']?.single || groups?.['main camera']?.features],
    ['Battery', groups?.battery?.type],
  ];

  return (
    <section className="spec-sheet" aria-label="Phone specifications">
      <button type="button" onClick={onBack}>Back to search</button>
      {error ? (
        <div role="alert">
          <p>Phonebase could not load specifications for this model.</p>
          <button type="button" onClick={() => { setError(false); setAttempt(attempt + 1); }}>Try again</button>
        </div>
      ) : !spec ? <p role="status">Loading specifications…</p> : (
        <>
          <h1>{spec.title}</h1>
          <div className="overview">
            {spec.image && (
              <a href={spec.image} target="_blank" rel="noreferrer" aria-label={`Open larger image of ${spec.title}`}>
                <img src={spec.image} alt={spec.title} />
              </a>
            )}
            <dl className="highlights">
              {highlights.map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value || 'Not listed'}</dd></div>
              ))}
            </dl>
          </div>
          <h2>{spec.title} – Specifications</h2>
          {Object.entries(spec.groups).map(([name, rows], index) => (
            <details className="spec-group" key={name} open={index === 0}>
              <summary>{name}</summary>
              <dl>
                {Object.entries(rows).map(([label, value]) => (
                  <div key={label}><dt>{label === 'empty' ? 'Additional details' : label.replaceAll('_', ' ')}</dt><dd>{value}</dd></div>
                ))}
              </dl>
            </details>
          ))}
          <ShareLinks />
        </>
      )}
    </section>
  );
}

function App() {
  const [slug, setSlug] = useState(currentSlug);

  useEffect(() => {
    const onPopState = () => setSlug(currentSlug());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  function navigate(next: string) {
    const url = new URL(window.location.href);
    if (next) url.searchParams.set('q', next);
    else url.searchParams.delete('q');
    window.history.pushState(null, '', url);
    setSlug(next);
    window.scrollTo(0, 0);
  }

  return (
    <>
      <main>
        <div hidden={Boolean(slug)}><PhoneSearch onView={navigate} /></div>
        {slug && <Specifications key={slug} slug={slug} onBack={() => navigate('')} />}
      </main>
      <footer>© {new Date().getFullYear()} Phonebase</footer>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
