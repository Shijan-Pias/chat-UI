import ReactMarkdown from 'react-markdown';

function TypingDots() {
  return (
    <span className="flex gap-1 py-1.5" role="status" aria-label="Assistant is typing">
      <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
    </span>
  );
}

function Sources({ sources }) {
  return (
    <details className="mt-2 border-t border-slate-100 pt-2 text-xs text-slate-500">
      <summary className="cursor-pointer select-none">খুঁজে পাওয়া তথ্য ({sources.length})</summary>
      <ul className="mt-1 space-y-1">
        {sources.map((s) => (
          <li key={s.n}>
            <span className="font-medium">[{s.n}]</span> {s.snippet}…
          </li>
        ))}
      </ul>
    </details>
  );
}

export default function Message({ role, content, pending, sources }) {
  const isUser = role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${
          isUser
            ? 'bg-teal-700 text-white'
            : 'bg-white text-slate-800 ring-1 ring-slate-200'
        }`}
      >
        {pending && !content ? (
          <TypingDots />
        ) : isUser ? (
          <p className="whitespace-pre-wrap">{content}</p>
        ) : (
          <>
            <div className="md-body">
              <ReactMarkdown>{content}</ReactMarkdown>
            </div>
            {sources?.length > 0 && <Sources sources={sources} />}
          </>
        )}
      </div>
    </div>
  );
}