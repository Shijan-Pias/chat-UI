import { useCallback, useState } from 'react';

export default function AdminPanel() {
  const [key, setKey] = useState('');
  const [docs, setDocs] = useState([]);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch('/admin/documents', { headers: { 'x-admin-key': key } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setDocs([]);
      setStatus(data.error || `Error ${res.status}`);
      return;
    }
    setStatus('');
    setDocs(data.documents);
  }, [key]);

  const upload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setBusy(true);
    setStatus('আপলোড হচ্ছে, embedding চলছে...');
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/admin/documents', {
        method: 'POST',
        headers: { 'x-admin-key': key },
        body: form,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatus(`সফল: ${data.chunks}টা chunk তৈরি হয়েছে`);
        await load();
      } else {
        setStatus(data.error || `Error ${res.status}`);
      }
    } catch {
      setStatus('নেটওয়ার্ক সমস্যা');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (source) => {
    if (!window.confirm(`"${source}" মুছে ফেলবে?`)) return;
    const res = await fetch(`/admin/documents?source=${encodeURIComponent(source)}`, {
      method: 'DELETE',
      headers: { 'x-admin-key': key },
    });
    const data = await res.json().catch(() => ({}));
    setStatus(res.ok ? `${data.deleted}টা chunk মোছা হয়েছে` : data.error || `Error ${res.status}`);
    if (res.ok) await load();
  };

  return (
    <div className="mx-auto max-w-2xl p-4 text-slate-800">
      <h1 className="mb-4 text-lg font-semibold">নথি ব্যবস্থাপনা (Admin)</h1>

      <div className="mb-4 flex gap-2">
        <input
          type="password"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="Admin key"
          aria-label="Admin key"
          className="h-11 flex-1 rounded-xl border border-slate-300 px-3 outline-none focus:border-teal-700"
        />
        <button
          onClick={load}
          disabled={!key}
          className="h-11 rounded-xl border border-slate-300 px-4 text-sm font-medium hover:bg-slate-50 disabled:opacity-40"
        >
          তালিকা দেখো
        </button>
      </div>

      <label className="mb-3 block">
        <span className="mb-1 block text-sm text-slate-600">.txt বা .md ফাইল (সর্বোচ্চ ২০০ KB)</span>
        <input type="file" accept=".txt,.md" onChange={upload} disabled={!key || busy} className="block text-sm" />
      </label>

      {status && (
        <p role="status" className="mb-3 rounded-xl bg-slate-100 px-3 py-2 text-sm">
          {status}
        </p>
      )}

      <ul className="space-y-2">
        {docs.map((d) => (
          <li key={d.source} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
            <span>
              {d.source} <span className="text-slate-500">({d.chunks} chunk)</span>
            </span>
            <button onClick={() => remove(d.source)} className="text-red-600 hover:underline">
              মুছো
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}