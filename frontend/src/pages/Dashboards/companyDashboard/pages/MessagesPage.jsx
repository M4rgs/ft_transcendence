import { MessageSquare } from "lucide-react";
import CompanyPageHeader from "../componentsDashboard/CompanyPageHeader";
import { ChatPanel } from "../../../../components/chat/ChatPanel";

export default function MessagesPage() {
  return (
    <div className="min-h-full bg-slate-50 pb-20">
      <CompanyPageHeader title="Messages" subtitle="Communicate with workers and other users on Moqaf." icon={MessageSquare} className="mb-6" />

      <div className="h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)]">
        <ChatPanel
          participantLabel="User"
          theme="company"
        />
      </div>
    </div>
  );
}