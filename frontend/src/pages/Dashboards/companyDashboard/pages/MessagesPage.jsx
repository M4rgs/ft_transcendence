
import { ChatPanel } from "../../../../components/chat/ChatPanel";

export default function MessagesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Messages
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Communicate with workers and other users on Moqaf.
        </p>
      </div>

      <ChatPanel
        participantLabel="User"
        theme="company"
      />
    </div>
  );
}
