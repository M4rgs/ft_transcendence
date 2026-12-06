import { useEffect, useRef, useState } from "react";
import { MessageSquare, Pencil, X } from "lucide-react";
import { ChatPanel } from "../../../../components/chat/ChatPanel";
import CompanyPageHeader from "../componentsDashboard/CompanyPageHeader";
import { getAllPlatformWorkers } from "../services/companyService";

function NewMessageDialog({ onClose, onSelect }) {
  const dialogRef = useRef(null);
  const [workers, setWorkers] = useState(null);
  const [workerId, setWorkerId] = useState("");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  useEffect(() => {
    let active = true;
    getAllPlatformWorkers(() => active)
      .then((data) => { if (active) setWorkers(data); })
      .catch((cause) => { if (active) setError(cause.message || "Could not load workers."); });
    return () => { active = false; };
  }, [attempt]);

  function handleSubmit(event) {
    event.preventDefault();
    const selectedWorker = workers?.find((worker) => String(worker.id) === workerId);
    if (selectedWorker) onSelect(selectedWorker.id);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="new-message-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-md overflow-auto rounded-3xl border-0 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/55"
    >
      <form onSubmit={handleSubmit}>
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 p-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-violet-100 p-2 text-violet-700"><MessageSquare size={19} aria-hidden="true" /></span>
            <h2 id="new-message-title" className="text-lg font-bold">New message</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close new message" className="rounded-xl border border-slate-200 p-2 hover:bg-slate-50"><X size={18} /></button>
        </header>
        <div className="space-y-2 bg-slate-50 p-4 sm:px-6">
          <label htmlFor="message-worker" className="block text-sm font-semibold">Worker</label>
          <select
            id="message-worker"
            value={workerId}
            onChange={(event) => setWorkerId(event.target.value)}
            disabled={!workers?.length}
            required
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100 disabled:bg-slate-100"
          >
            <option value="">{!workers && !error ? "Loading workers…" : "Select a worker"}</option>
            {workers?.map((worker) => {
              const name = [worker.firstName, worker.lastName].filter(Boolean).join(" ") || `Worker #${worker.id}`;
              return <option key={worker.id} value={worker.id}>{worker.profession ? `${name} · ${worker.profession}` : name}</option>;
            })}
          </select>
          {error && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p role="alert" className="text-sm text-red-700">{error}</p>
              <button type="button" onClick={() => { setError(""); setAttempt((value) => value + 1); }} className="text-sm font-semibold !text-violet-700 underline">Retry</button>
            </div>
          )}
          {workers?.length === 0 && <p className="text-sm text-slate-500">No workers are available to message.</p>}
        </div>
        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 p-4 sm:px-6">
          <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50">Cancel</button>
          <button type="submit" disabled={!workerId} className="rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-semibold !text-white hover:bg-violet-800 disabled:opacity-45">Open conversation</button>
        </div>
      </form>
    </dialog>
  );
}

export default function MessagesPage({ initialWorkerId }) {
  const [showNewMessage, setShowNewMessage] = useState(false);
  const [recipient, setRecipient] = useState({ id: initialWorkerId, version: 0 });

  return (
    <div className="min-h-full bg-slate-50 pb-20">
      <CompanyPageHeader title="Messages" subtitle="Start or continue a conversation with a worker." icon={MessageSquare} className="mb-6">
        <button type="button" onClick={() => setShowNewMessage(true)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-semibold !text-white hover:bg-violet-800">
          <Pencil size={15} aria-hidden="true" />
          New Message
        </button>
      </CompanyPageHeader>

      <div className="h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)]">
        <ChatPanel key={recipient.version} participantLabel="Worker" theme="company" initialRecipientId={recipient.id} />
      </div>

      {showNewMessage && (
        <NewMessageDialog
          onClose={() => setShowNewMessage(false)}
          onSelect={(id) => {
            setRecipient((previous) => ({ id, version: previous.version + 1 }));
            setShowNewMessage(false);
          }}
        />
      )}
    </div>
  );
}
