import { ChatPanel } from "../../../../components/chat/ChatPanel";

export default function MessagesPage() {
  return (
    <div className="min-h-full bg-slate-50 pb-20">
      <header className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Messages
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Communicate with workers and other users on Moqaf.
          </p>
        </div>
      </header>

      <div className="h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)]">
        <ChatPanel
          participantLabel="User"
          theme="company"
        />
      </div>
    </div>
  );
}