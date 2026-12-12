import { useState } from 'react';
import ReactMarkdown from 'react-markdown';

const CITE_RE = /\[(\d{1,2}(?:\s*,\s*\d{1,2})*)\]/g;

function linkCitations(text, maxN) {
  return text.replace(CITE_RE, (_, group) =>
    group
      .split(',')
      .map((p) => Number(p.trim()))
      .filter((n) => n >= 1 && n <= maxN)
      .map((n) => `[${n}](#cite-${n})`)
      .join(' ')
  );
}

function TypingDots() {
  return (
    <span className="flex gap-1 py-1.5" role="status" aria-label="Assistant is typing">
      <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
    </span>
  );
}

function SourceList({ sources, cited, activeN, onPick }) {
  const usedSet = new Set(cited ?? []);
  const used = sources.filter((s) => usedSet.has(s.n));
  const others = sources.filter((s) => !usedSet.has(s.n));

  const item = (s) => (
    <li
      key={s.n}
      className={`rounded-md px-2 py-1 ${activeN === s.n ? 'bg-teal-50 ring-1 ring-teal-600/40' : ''}`}
    >
      <button type="button" onClick={() => onPick(s.n)} className="mr-1 font-medium text-teal-700">
        [{s.n}]
      </button>
      {s.snippet}…
    </li>
  );

  return (
    <div className="mt-2 border-t border-slate-100 pt-2 text-xs text-slate-600">
      {used.length > 0 && (
        <>
          <p className="mb-1 font-medium">AI-র উল্লেখ করা অংশ</p>
          <ul className="space-y-1">{used.map(item)}</ul>
        </>
      )}

      {Array.isArray(cited) && cited.length === 0 && (
        <p className="rounded-md bg-amber-50 px-2 py-1 text-amber-800">
          উত্তরে কোনো উৎস-চিহ্ন নেই, তাই কোন অংশ থেকে নেওয়া তা নিশ্চিত নয়।
        </p>
      )}

      {others.length > 0 && (
        <details className="mt-2 text-slate-500">
          <summary className="cursor-pointer select-none">
            {used.length > 0 ? 'অন্যান্য খুঁজে পাওয়া তথ্য' : 'খুঁজে পাওয়া তথ্য'} ({others.length})
          </summary>
          <ul className="mt-1 space-y-1">{others.map(item)}</ul>
        </details>
      )}
    </div>
  );
}

export default function Message({ role, content, pending, sources, cited }) {
  const isUser = role === 'user';
  const [activeN, setActiveN] = useState(null);

  const maxN = sources?.length ?? 0;

  const components = {
    a: ({ href, children }) => {
      const m = /^#cite-(\d+)$/.exec(href ?? '');
      if (m) {
        const n = Number(m[1]);
        return (
          <button
            type="button"
            onClick={() => setActiveN(n)}
            aria-label={`উৎস ${n}`}
            className="mx-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-teal-100 px-1 align-middle text-[11px] font-semibold text-teal-800 hover:bg-teal-200"
          >
            {n}
          </button>
        );
      }
      return (
        <a href={href} target="_blank" rel="noreferrer noopener" className="underline">
          {children}
        </a>
      );
    },
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${
          isUser ? 'bg-teal-700 text-white' : 'bg-white text-slate-800 ring-1 ring-slate-200'
        }`}
      >
        {pending && !content ? (
          <TypingDots />
        ) : isUser ? (
          <p className="whitespace-pre-wrap">{content}</p>
        ) : (
          <>
            <div className="md-body">
              <ReactMarkdown components={components}>{linkCitations(content, maxN)}</ReactMarkdown>
            </div>
            {maxN > 0 && (
              <SourceList sources={sources} cited={cited} activeN={activeN} onPick={setActiveN} />
            )}
          </>
        )}
      </div>
    </div>
  );
}