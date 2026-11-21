
import { useState, useEffect, useRef } from "react";
import {
    Phone, MoreHorizontal, Send, Search, MessageCircle,
    Paperclip, Smile, ArrowLeft, CalendarDays, MapPin,
    Clock, CircleDollarSign, CheckCheck
} from "lucide-react";
import { getFormattedJobs } from "../apis/allJobsApi";

export function MessageSection({ id, profile, selectedClientId, setSelectedClientId }) {

    const [allJobs, setAllJobs] = useState([]);
    const [messagesByClient, setMessagesByClient] = useState({});
    const [message, setMessage] = useState("");
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef(null);
    const textareaRef = useRef(null);

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const data = await getFormattedJobs();
                setAllJobs(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error("Failed to fetch conversations:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchJobs();
    }, []);

    const conversationsMap = new Map();

    allJobs.filter(job => job.status === "IN-PROGRESS").forEach(job => {
        if (job.clientId == null) return;

        const clientId = Number(job.clientId);

        if (!conversationsMap.has(clientId)) {
            conversationsMap.set(clientId, {
                clientId,
                customer: job.customer || `Client #${clientId}`,
                job
            });
        }
    });

    const conversations = Array.from(conversationsMap.values());

    useEffect(() => {
        if (selectedClientId === null && conversations.length > 0) {
            setSelectedClientId(conversations[0].clientId);
        }
    }, [allJobs]);

    const filteredConversations = conversations.filter(conversation =>
        conversation.customer.toLowerCase().includes(search.toLowerCase())
    );

    const selectedConversation = conversations.find(
        conversation => conversation.clientId === selectedClientId
    );

    const selectedJobs = allJobs.filter(
        job => Number(job.clientId) === selectedClientId &&
               job.status === "IN-PROGRESS"
    );

    const selectedJob = selectedJobs[0];

    const messages = messagesByClient[selectedClientId] || [];

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, selectedClientId]);

    const handleSend = () => {
        if (!message.trim() || selectedClientId === null) return;

        const newMessage = {
            id: Date.now(),
            text: message.trim(),
            time: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit"
            }),
            sender: "worker"
        };

        setMessagesByClient(prev => ({
            ...prev,
            [selectedClientId]: [
                ...(prev[selectedClientId] || []),
                newMessage
            ]
        }));

        setMessage("");

        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
        }
    };

    const handleMessageChange = e => {
        setMessage(e.target.value);
        e.target.style.height = "auto";
        e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
    };

    const handleKeyDown = e => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const getInitials = name => {
        return name
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map(part => part[0])
            .join("")
            .toUpperCase();
    };

    const formatPrice = price => {
        if (price == null) return "-";
        return `${price} MAD`;
    };

    const formatStatus = status => {
        if (!status) return "-";
        return status.replaceAll("-", " ");
    };

    const statusColor = status => {
        switch (status) {
            case "COMPLETED":
                return "bg-emerald-50 text-emerald-700";
            case "IN-PROGRESS":
                return "bg-blue-50 text-blue-700";
            case "CANCELLED":
                return "bg-red-50 text-red-600";
            case "NEW-REQUEST":
                return "bg-amber-50 text-amber-700";
            default:
                return "bg-slate-100 text-slate-600";
        }
    };

    return (
        <div className="h-[calc(100vh-130px)] min-h-[620px] bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)_270px] shadow-sm">

            {/* Conversation list */}
            <div className="border-r border-slate-100 flex flex-col min-h-0">
                <div className="p-5 border-b border-slate-100">
                    <div className="flex items-center justify-between">
                        <h2 className="font-bold text-lg text-slate-800">
                            Messages
                        </h2>
                        <span className="text-xs text-slate-400">
                            {conversations.length} customers
                        </span>
                    </div>

                    <div className="mt-4 relative">
                        <Search
                            size={16}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search customers..."
                            className="w-full bg-slate-50 border border-slate-100 rounded-xl pl-9 pr-3 py-2.5 text-xs outline-none focus:border-amber-500"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {loading ? (
                        <p className="text-xs text-slate-400 text-center p-6">
                            Loading conversations...
                        </p>
                    ) : filteredConversations.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-6 text-center">
                            <MessageCircle size={28} className="text-slate-300 mb-2" />
                            <p className="text-sm font-semibold text-slate-600">
                                No customers found
                            </p>
                            <p className="text-xs text-slate-400 mt-1">
                                Your conversations will appear here.
                            </p>
                        </div>
                    ) : (
                        filteredConversations.map(conversation => {
                            const clientMessages =
                                messagesByClient[conversation.clientId] || [];

                            const lastMessage =
                                clientMessages[clientMessages.length - 1];

                            return (
                                <button
                                    key={conversation.clientId}
                                    onClick={() => {
                                        setSelectedClientId(conversation.clientId);
                                        setMessage("");
                                    }}
                                    className={`w-full p-4 flex items-center gap-3 text-left border-b border-slate-50 transition-colors ${
                                        selectedClientId === conversation.clientId
                                            ? "bg-amber-50"
                                            : "hover:bg-slate-50"
                                    }`}
                                >
                                    <div className="w-11 h-11 shrink-0 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-sm">
                                        {getInitials(conversation.customer)}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex justify-between items-center gap-2">
                                            <b className="text-xs text-slate-800 truncate">
                                                {conversation.customer}
                                            </b>
                                            <span className="text-[9px] text-slate-400 shrink-0">
                                                {lastMessage?.time || ""}
                                            </span>
                                        </div>

                                        <p className="text-[10px] text-slate-500 mt-1 truncate">
                                            {lastMessage?.text || conversation.job.service || "No messages yet"}
                                        </p>
                                    </div>
                                </button>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Chat area */}
            <div className="flex flex-col min-h-0 min-w-0">
                {selectedConversation ? (
                    <>
                        {/* Chat header */}
                        <div className="p-4 border-b border-slate-100 flex items-center gap-3">
                            <div className="w-10 h-10 shrink-0 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-sm">
                                {getInitials(selectedConversation.customer)}
                            </div>

                            <div className="min-w-0">
                                <b className="text-sm text-slate-800">
                                    {selectedConversation.customer}
                                </b>
                                <p className="text-[10px] text-slate-400">
                                    Customer #{selectedClientId}
                                </p>
                            </div>

                            <div className="ml-auto flex items-center gap-1">
                                <button
                                    title="Call customer"
                                    className="p-2.5 rounded-xl text-slate-500 hover:bg-slate-100"
                                >
                                    <Phone size={17} />
                                </button>
                                <button
                                    title="More options"
                                    className="p-2.5 rounded-xl text-slate-500 hover:bg-slate-100"
                                >
                                    <MoreHorizontal size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 bg-slate-50/70 p-5 overflow-y-auto">
                            {messages.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-center">
                                    <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center mb-4">
                                        <MessageCircle size={28} className="text-amber-600" />
                                    </div>
                                    <h3 className="font-semibold text-sm text-slate-700">
                                        Start a conversation
                                    </h3>
                                    <p className="text-xs text-slate-400 mt-1 max-w-[220px]">
                                        Send a message to {selectedConversation.customer}.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {messages.map(msg => (
                                        <div
                                            key={msg.id}
                                            className={`flex ${
                                                msg.sender === "worker"
                                                    ? "justify-end"
                                                    : "justify-start"
                                            }`}
                                        >
                                            <div className="max-w-[80%] sm:max-w-[70%]">
                                                <div
                                                    className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words ${
                                                        msg.sender === "worker"
                                                            ? "bg-amber-700 text-white rounded-br-md"
                                                            : "bg-white border border-slate-100 text-slate-700 rounded-bl-md"
                                                    }`}
                                                >
                                                    {msg.text}
                                                </div>

                                                <div className={`flex items-center gap-1 mt-1 text-[9px] text-slate-400 ${
                                                    msg.sender === "worker"
                                                        ? "justify-end"
                                                        : "justify-start"
                                                }`}>
                                                    {msg.time}
                                                    {msg.sender === "worker" && (
                                                        <CheckCheck size={12} />
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    <div ref={messagesEndRef} />
                                </div>
                            )}
                        </div>

                        {/* Message input */}
                        <div className="p-3 sm:p-4 border-t border-slate-100">
                            <div className="flex items-end gap-2 bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2 focus-within:border-amber-500 transition-colors">

                                <textarea
                                    ref={textareaRef}
                                    rows={1}
                                    value={message}
                                    onChange={handleMessageChange}
                                    onKeyDown={handleKeyDown}
                                    placeholder="Write a message..."
                                    className="flex-1 min-w-0 bg-transparent py-2 text-sm text-slate-700 outline-none resize-none max-h-[120px] overflow-y-auto"
                                />

                                

                                <button
                                    onClick={handleSend}
                                    disabled={!message.trim()}
                                    className="w-9 h-9 shrink-0 rounded-xl bg-amber-700 text-white flex items-center justify-center hover:bg-amber-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                >
                                    <Send size={16} />
                                </button>
                            </div>

                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
                        <MessageCircle size={36} className="text-slate-300 mb-3" />
                        <h3 className="font-semibold text-slate-700">
                            Your messages
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">
                            Select a customer to open a conversation.
                        </p>
                    </div>
                )}
            </div>

            {/* Booking summary */}
            <div className="hidden xl:block border-l border-slate-100 p-5 overflow-y-auto">
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                    Booking details
                </p>

                {selectedJob ? (
                    <>
                        <div className="mt-5">
                            <div className="w-11 h-11 rounded-xl bg-amber-50 flex items-center justify-center text-amber-700">
                                <CalendarDays size={21} />
                            </div>

                            <h3 className="font-bold text-sm text-slate-800 mt-3">
                                {selectedJob.service || "Service"}
                            </h3>

                            <p className="text-xs text-slate-400 mt-1">
                                {selectedJob.customer}
                            </p>
                        </div>

                        <div className="mt-5">
                            <span className={`inline-flex px-3 py-1.5 rounded-full text-[10px] font-bold ${statusColor(selectedJob.status)}`}>
                                {formatStatus(selectedJob.status)}
                            </span>
                        </div>

                        <div className="mt-6 space-y-5">
                            <div className="flex gap-3 items-start">
                                <CalendarDays size={16} className="text-slate-400 mt-0.5" />
                                <div>
                                    <p className="text-[10px] text-slate-400">Date</p>
                                    <p className="text-xs font-semibold text-slate-700 mt-1">
                                        {selectedJob.date || "-"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3 items-start">
                                <Clock size={16} className="text-slate-400 mt-0.5" />
                                <div>
                                    <p className="text-[10px] text-slate-400">Time</p>
                                    <p className="text-xs font-semibold text-slate-700 mt-1">
                                        {selectedJob.time || "-"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3 items-start">
                                <MapPin size={16} className="text-slate-400 mt-0.5" />
                                <div>
                                    <p className="text-[10px] text-slate-400">Location</p>
                                    <p className="text-xs font-semibold text-slate-700 mt-1 break-words">
                                        {selectedJob.location || "-"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3 items-start">
                                <CircleDollarSign size={16} className="text-slate-400 mt-0.5" />
                                <div>
                                    <p className="text-[10px] text-slate-400">Price</p>
                                    <p className="text-xs font-semibold text-slate-700 mt-1">
                                        {formatPrice(selectedJob.price)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {selectedJobs.length > 1 && (
                            <div className="mt-6 pt-4 border-t border-slate-100">
                                <p className="text-[10px] text-slate-400">
                                    Other bookings
                                </p>
                                <p className="text-xs font-semibold text-slate-700 mt-1">
                                    {selectedJobs.length - 1} more booking(s)
                                </p>
                            </div>
                        )}

                        {selectedJob.description && (
                            <div className="mt-6 pt-4 border-t border-slate-100">
                                <p className="text-[10px] text-slate-400">
                                    Description
                                </p>
                                <p className="text-xs text-slate-600 mt-2 leading-relaxed break-words">
                                    {selectedJob.description}
                                </p>
                            </div>
                        )}
                    </>
                ) : (
                    <p className="text-xs text-slate-400 mt-5">
                        No booking found for this customer.
                    </p>
                )}
            </div>
        </div>
    );
}
