import { useChat } from './hooks/useChat.js';
import ChatWindow from './components/ChatWindow.jsx';
import Composer from './components/Composer.jsx';
import AdminPanel from './components/AdminPanel.jsx';

function ChatApp() {
  const { messages, isStreaming, error, send, stop } = useChat();

  return (
    <div className="flex h-dvh flex-col bg-slate-50 text-slate-800">
      <header className="border-b border-slate-200 bg-white px-4 py-3">
        <h1 className="mx-auto max-w-2xl text-base font-semibold">Store Assistant</h1>
      </header>
      <ChatWindow messages={messages} error={error} />
      <Composer onSend={send} onStop={stop} isStreaming={isStreaming} />
    </div>
  );
}

export default function App() {
  return window.location.hash === '#admin' ? <AdminPanel /> : <ChatApp />;
}