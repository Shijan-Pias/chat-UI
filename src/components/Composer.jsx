import { useState } from 'react';

export default function Composer({ onSend, onStop, isStreaming }) {
  const [text, setText] = useState('');

  const submit = () => {
    if (!text.trim() || isStreaming) return;
    onSend(text);
    setText('');
  };

  return (
    <div className="border-t border-slate-200 bg-white p-3">
      <div className="mx-auto flex max-w-2xl items-end gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
          rows={1}
          maxLength={1000}
          placeholder="আপনার প্রশ্ন লিখুন..."
          aria-label="Message"
          className="max-h-32 min-h-[44px] flex-1 resize-none rounded-xl border border-slate-300 px-3 py-2.5 text-[15px] outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20"
        />
        {isStreaming ? (
          <button
            onClick={onStop}
            className="h-11 rounded-xl border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            থামাও
          </button>
        ) : (
          <button
            onClick={submit}
            disabled={!text.trim()}
            className="h-11 rounded-xl bg-teal-700 px-4 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-40"
          >
            পাঠাও
          </button>
        )}
      </div>
    </div>
  );
}