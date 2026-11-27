import { ChatPanel } from "../../../../components/chat/ChatPanel";

export function MessageSection({ selectedClientId }) {
    return (
        <ChatPanel
            participantLabel="Customer"
            theme="worker"
            initialRecipientId={selectedClientId}
        />
    );
}