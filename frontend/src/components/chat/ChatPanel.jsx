import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  ArrowLeft,
  MessageCircle,
  Send,
} from "lucide-react";

import { useChatSocket } from "../../hooks/useChatSocket";
import {
  findOrCreateConversation,
  getConversations,
  getMessages,
  markConversationAsRead,
} from "../../services/chatApi";

const CHAT_THEMES = {
  customer: {
    selected: "bg-teal-50 text-teal-800",
    avatar: "bg-teal-100 text-teal-700",
    emptyIcon: "bg-teal-50 text-teal-600",
    sentMessage: "bg-teal-600 text-white",
    sentTime: "text-teal-100",
    badge: "bg-teal-600 text-white",
    inputFocus: "focus:border-teal-500 focus:ring-teal-100",
    sendButton: "bg-teal-600 hover:bg-teal-700",
  },
  worker: {
    selected: "bg-amber-50 text-amber-800",
    avatar: "bg-amber-100 text-amber-700",
    emptyIcon: "bg-amber-50 text-amber-600",
    sentMessage: "bg-amber-500 text-white",
    sentTime: "text-amber-100",
    badge: "bg-amber-500 text-white",
    inputFocus: "focus:border-amber-500 focus:ring-amber-100",
    sendButton: "bg-amber-500 hover:bg-amber-600",
  },
  company: {
    selected: "bg-violet-50 text-violet-800",
    avatar: "bg-violet-100 text-violet-700",
    emptyIcon: "bg-violet-50 text-violet-600",
    sentMessage: "bg-violet-600 text-white",
    sentTime: "text-violet-100",
    badge: "bg-violet-600 text-white",
    inputFocus: "focus:border-violet-500 focus:ring-violet-100",
    sendButton: "bg-violet-600 hover:bg-violet-700",
  },
};

function getParticipantName(conversation, participantLabel) {
  return conversation.otherParticipantName
    || `${participantLabel} #${conversation.otherParticipantId}`;
}

function getParticipantInitials(conversation) {
  const name = conversation.otherParticipantName?.trim();

  if (!name || name.startsWith("User #")) {
    return `U${conversation.otherParticipantId}`;
  }

  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function ParticipantAvatar({ conversation, className }) {
  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold ${className}`}
    >
      {getParticipantInitials(conversation)}

      {conversation.otherParticipantImage && (
        <img
          src={conversation.otherParticipantImage}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          onError={(event) => event.currentTarget.remove()}
        />
      )}
    </span>
  );
}

export function ChatPanel({
  participantLabel = "User",
  theme = "customer",
  initialRecipientId = null,
}) {
  const colors = CHAT_THEMES[theme] ?? CHAT_THEMES.customer;
  const [conversations, setConversations] = useState([]);
  const [conversationPage, setConversationPage] = useState(0);
  const [totalConversationPages, setTotalConversationPages] = useState(0);
  const [loadingMoreConversations, setLoadingMoreConversations] = useState(false);
  const [moreConversationsError, setMoreConversationsError] = useState(null);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [olderMessagesLoading, setOlderMessagesLoading] = useState(false);
  const [olderMessagesError, setOlderMessagesError] = useState(null);
  const [hasOlderMessages, setHasOlderMessages] = useState(false);
  const [messagesError, setMessagesError] = useState(null);
  const [draft, setDraft] = useState("");
  const [sendError, setSendError] = useState(null);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const messagePageRef = useRef(0);
  const loadingOlderMessagesRef = useRef(false);
  const pendingPrependScrollHeightRef = useRef(null);
  const conversationsRef = useRef([]);
  const conversationRefreshRef = useRef(null);

  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  const refreshConversations = useCallback(() => {
    if (conversationRefreshRef.current) {
      return conversationRefreshRef.current;
    }

    const refreshRequest = getConversations()
      .then((data) => {
        setConversations((currentConversations) => {
          const firstPageIds = new Set(
            data.content.map((conversation) => conversation.id)
          );
          const previouslyLoadedConversations = currentConversations
            .filter((conversation) => !firstPageIds.has(conversation.id));

          return [...data.content, ...previouslyLoadedConversations];
        });
        setTotalConversationPages(data.totalPages);
        return data.content;
      })
      .catch((requestError) => {
        console.error(
          "Failed to refresh conversations:",
          requestError
        );
        return conversationsRef.current;
      })
      .finally(() => {
        if (conversationRefreshRef.current === refreshRequest) {
          conversationRefreshRef.current = null;
        }
      });

    conversationRefreshRef.current = refreshRequest;
    return refreshRequest;
  }, []);

  const loadMoreConversations = useCallback(async () => {
    if (loadingMoreConversations || conversationPage + 1 >= totalConversationPages) {
      return;
    }

    const nextPage = conversationPage + 1;
    setLoadingMoreConversations(true);
    setMoreConversationsError(null);

    try {
      const data = await getConversations(nextPage);
      setConversations((currentConversations) => {
        const existingIds = new Set(
          currentConversations.map((conversation) => conversation.id)
        );
        const additionalConversations = data.content.filter(
          (conversation) => !existingIds.has(conversation.id)
        );

        return [...currentConversations, ...additionalConversations];
      });
      setConversationPage(data.page);
      setTotalConversationPages(data.totalPages);
    } catch (requestError) {
      setMoreConversationsError(requestError.message);
    } finally {
      setLoadingMoreConversations(false);
    }
  }, [conversationPage, loadingMoreConversations, totalConversationPages]);

  const handleIncomingMessage = useCallback(
    (incomingMessage) => {
      const conversationExists = conversationsRef.current.some(
        (conversation) =>
          conversation.id === incomingMessage.conversationId
      );

      if (!conversationExists) {
        refreshConversations();
        return;
      }

      setConversations((currentConversations) => {
        const conversation = currentConversations.find(
          (item) => item.id === incomingMessage.conversationId
        );

        if (!conversation) {
          return currentConversations;
        }

        const isReceived =
          incomingMessage.senderId
          === conversation.otherParticipantId;
        const isOpen =
          selectedConversation?.id === conversation.id;
        const updatedConversation = {
          ...conversation,
          updatedAt: incomingMessage.createdAt,
          lastMessageContent: incomingMessage.content,
          lastMessageSenderId: incomingMessage.senderId,
          lastMessageAt: incomingMessage.createdAt,
          unreadCount:
            isReceived && !isOpen
              ? (conversation.unreadCount ?? 0) + 1
              : conversation.unreadCount ?? 0,
        };

        return [
          updatedConversation,
          ...currentConversations.filter(
            (item) => item.id !== conversation.id
          ),
        ];
      });

      if (
        incomingMessage.conversationId
        !== selectedConversation?.id
      ) {
        return;
      }

      if (
        incomingMessage.senderId
        === selectedConversation.otherParticipantId
      ) {
        markConversationAsRead(
          selectedConversation.id
        ).catch((requestError) => {
          console.error(
            "Failed to mark conversation as read:",
            requestError
          );
        });
      }

      setMessages((currentMessages) => {
        const alreadyExists = currentMessages.some(
          (message) => message.id === incomingMessage.id
        );

        if (alreadyExists) {
          return currentMessages;
        }

        return [...currentMessages, incomingMessage];
      });
    },
    [refreshConversations, selectedConversation]
  );

  const {
    connected,
    connectionError,
    sendMessage,
  } = useChatSocket(handleIncomingMessage);

  function handleSubmit(event) {
    event.preventDefault();

    if (!selectedConversation) {
      return;
    }

    const sent = sendMessage(
      selectedConversation.id,
      draft
    );

    if (!sent) {
      setSendError(
        connected
          ? "Enter a message before sending."
          : "Chat is reconnecting. Please try again."
      );
      return;
    }

    setDraft("");
    setSendError(null);
  }

  function openConversation(conversation) {
    const openedConversation = {
      ...conversation,
      unreadCount: 0,
    };

    setConversations((currentConversations) =>
      currentConversations.map((item) =>
        item.id === conversation.id
          ? openedConversation
          : item
      )
    );
    setSelectedConversation(openedConversation);
    setMessages([]);
    messagePageRef.current = 0;
    setHasOlderMessages(false);
    loadingOlderMessagesRef.current = false;
    pendingPrependScrollHeightRef.current = null;
    setMessagesError(null);
    setOlderMessagesError(null);
    setSendError(null);
  }

  function closeConversation() {
    setSelectedConversation(null);
    setMessages([]);
    messagePageRef.current = 0;
    setHasOlderMessages(false);
    loadingOlderMessagesRef.current = false;
    pendingPrependScrollHeightRef.current = null;
    setMessagesError(null);
    setOlderMessagesError(null);
    setSendError(null);
  }

  useEffect(() => {
    let cancelled = false;

    async function loadConversations() {
      try {
        setLoading(true);
        setError(null);

        const recipientId = Number(initialRecipientId);
        const initialConversation =
          Number.isInteger(recipientId) && recipientId > 0
            ? await findOrCreateConversation(recipientId)
            : null;

        const data = await getConversations();

        if (cancelled) {
          return;
        }

        const loadedConversations = initialConversation
          && !data.content.some(
            (conversation) =>
              conversation.id === initialConversation.id
          )
          ? [initialConversation, ...data.content]
          : data.content;

        setConversations(loadedConversations);
        setConversationPage(data.page);
        setTotalConversationPages(data.totalPages);
        setMoreConversationsError(null);

        if (initialConversation) {
          setSelectedConversation(initialConversation);
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadConversations();

    return () => {
      cancelled = true;
    };
  }, [initialRecipientId]);

  useEffect(() => {
    if (!selectedConversation) {
      return;
    }

    let cancelled = false;

    async function loadMessages() {
      try {
        setMessagesLoading(true);
        setMessagesError(null);

        const data = await getMessages(
          selectedConversation.id
        );

        if (!cancelled) {
          setMessages([...data.content].reverse());
          messagePageRef.current = data.page;
          setHasOlderMessages(data.page + 1 < data.totalPages);
        }
      } catch (requestError) {
        if (!cancelled) {
          setMessagesError(requestError.message);
        }
      } finally {
        if (!cancelled) {
          setMessagesLoading(false);
        }
      }
    }

    loadMessages();

    return () => {
      cancelled = true;
    };
  }, [selectedConversation]);

  const loadOlderMessages = useCallback(async () => {
    const container = messagesContainerRef.current;

    if (
      !selectedConversation
      || !container
      || !hasOlderMessages
      || olderMessagesError
      || loadingOlderMessagesRef.current
    ) {
      return;
    }

    loadingOlderMessagesRef.current = true;
    setOlderMessagesLoading(true);
    setOlderMessagesError(null);
    const previousScrollHeight = container.scrollHeight;
    const nextPage = messagePageRef.current + 1;
    const requestedConversationId = selectedConversation.id;

    try {
      const data = await getMessages(
        selectedConversation.id,
        nextPage
      );

      if (requestedConversationId !== Number(container.dataset.conversationId)) {
        return;
      }

      pendingPrependScrollHeightRef.current = previousScrollHeight;
      setMessages((currentMessages) => {
        const existingIds = new Set(
          currentMessages.map((message) => message.id)
        );
        const olderMessages = [...data.content]
          .reverse()
          .filter((message) => !existingIds.has(message.id));

        return [...olderMessages, ...currentMessages];
      });
      messagePageRef.current = data.page;
      setHasOlderMessages(data.page + 1 < data.totalPages);
    } catch (requestError) {
      console.error("Failed to load older messages:", requestError);
      if (requestedConversationId === Number(container.dataset.conversationId)) {
        setOlderMessagesError(requestError.message);
      }
    } finally {
      loadingOlderMessagesRef.current = false;
      setOlderMessagesLoading(false);
    }
  }, [hasOlderMessages, olderMessagesError, selectedConversation]);

  function handleMessagesScroll(event) {
    if (event.currentTarget.scrollTop <= 80) {
      loadOlderMessages();
    }
  }

  useEffect(() => {
    if (!selectedConversation) {
      return;
    }

    markConversationAsRead(
      selectedConversation.id
    ).catch((requestError) => {
      console.error(
        "Failed to mark conversation as read:",
        requestError
      );
    });
  }, [selectedConversation]);

  useLayoutEffect(() => {
    const container = messagesContainerRef.current;
    const previousScrollHeight = pendingPrependScrollHeightRef.current;

    if (container && previousScrollHeight !== null) {
      container.scrollTop += container.scrollHeight - previousScrollHeight;
      pendingPrependScrollHeightRef.current = null;
      return;
    }

    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  return (
    <section className="flex h-[calc(100dvh-9rem)] min-h-[32rem] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:h-[calc(100vh-8rem)]">
      <aside
        className={`${
          selectedConversation ? "hidden md:flex" : "flex"
        } w-full flex-col border-r border-slate-200 md:w-80 md:shrink-0`}
      >
        <header className="border-b border-slate-100 px-5 py-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Messages
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              {conversations.length} conversation
              {conversations.length === 1 ? "" : "s"}
            </p>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-2">
          {loading && (
            <p className="px-3 py-6 text-center text-sm text-slate-500">
              Loading conversations...
            </p>
          )}

          {error && (
            <p className="rounded-xl bg-red-50 px-3 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {!loading && !error && conversations.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <MessageCircle className="mb-3 text-slate-300" size={36} />
              <p className="font-semibold text-slate-700">
                No conversations yet
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Start a conversation from a profile or booking.
              </p>
            </div>
          )}

          <div className="space-y-1">
            {conversations.map((conversation) => {
              const isSelected =
                selectedConversation?.id === conversation.id;

              return (
                <button
                  key={conversation.id}
                  type="button"
                  onClick={() => openConversation(conversation)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                    isSelected
                      ? colors.selected
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <ParticipantAvatar
                    conversation={conversation}
                    className={`h-11 w-11 text-sm ${colors.avatar}`}
                  />

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">
                      {getParticipantName(
                        conversation,
                        participantLabel
                      )}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-slate-400">
                      {conversation.lastMessageContent
                        ? `${
                            conversation.lastMessageSenderId
                            !== conversation.otherParticipantId
                              ? "You: "
                              : ""
                          }${conversation.lastMessageContent}`
                        : "No messages yet"}
                    </span>
                  </span>

                  <span className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className="text-[10px] text-slate-400">
                      {new Date(conversation.updatedAt).toLocaleDateString([], {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>

                    {conversation.unreadCount > 0 && (
                      <span className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold ${colors.badge}`}>
                        {conversation.unreadCount > 99
                          ? "99+"
                          : conversation.unreadCount}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
          {moreConversationsError && (
            <p role="alert" className="mx-2 mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              Could not load more conversations: {moreConversationsError}
            </p>
          )}
          {conversationPage + 1 < totalConversationPages && (
            <button
              type="button"
              onClick={loadMoreConversations}
              disabled={loadingMoreConversations}
              className="mt-2 w-full rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:cursor-wait disabled:opacity-60"
            >
              {loadingMoreConversations
                ? "Loading conversations..."
                : moreConversationsError
                  ? "Retry loading conversations"
                  : "Load more conversations"}
            </button>
          )}
        </div>
      </aside>

      <div
        className={`${
          selectedConversation ? "flex" : "hidden md:flex"
        } min-w-0 flex-1 flex-col bg-slate-50`}
      >
        {!selectedConversation ? (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <span className={`mb-4 flex h-16 w-16 items-center justify-center rounded-full ${colors.emptyIcon}`}>
              <MessageCircle size={30} />
            </span>
            <h2 className="text-lg font-bold text-slate-800">
              Select a conversation
            </h2>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Choose someone from the conversation list to view and send messages.
            </p>
          </div>
        ) : (
          <>
            <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
              <button
                type="button"
                onClick={closeConversation}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 md:hidden"
                aria-label="Back to conversations"
              >
                <ArrowLeft size={20} />
              </button>

              <ParticipantAvatar
                conversation={selectedConversation}
                className={`h-10 w-10 text-sm ${colors.avatar}`}
              />

              <div className="min-w-0 flex-1">
                <h2 className="truncate text-sm font-bold text-slate-900">
                  {getParticipantName(
                    selectedConversation,
                    participantLabel
                  )}
                </h2>
              </div>
            </header>

            <div
              ref={messagesContainerRef}
              data-conversation-id={selectedConversation.id}
              onScroll={handleMessagesScroll}
              className="relative flex-1 overflow-y-auto px-4 py-5 sm:px-6"
            >
              {olderMessagesLoading && (
                <p className="absolute left-1/2 top-2 z-10 -translate-x-1/2 rounded-full bg-white/90 px-3 py-1 text-xs text-slate-500 shadow-sm">
                  Loading older messages...
                </p>
              )}
              {olderMessagesError && (
                <p role="alert" className="mb-3 flex items-center justify-between gap-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
                  <span>Could not load older messages: {olderMessagesError}</span>
                  <button
                    type="button"
                    onClick={loadOlderMessages}
                    disabled={olderMessagesLoading}
                    className="shrink-0 font-semibold underline disabled:opacity-50"
                  >
                    Retry
                  </button>
                </p>
              )}
              {messagesLoading && (
                <p className="py-6 text-center text-sm text-slate-500">
                  Loading messages...
                </p>
              )}

              {messagesError && (
                <p className="rounded-xl bg-red-50 px-3 py-3 text-sm text-red-700">
                  {messagesError}
                </p>
              )}

              {!messagesLoading
                && !messagesError
                && messages.length === 0 && (
                  <p className="py-8 text-center text-sm text-slate-400">
                    No messages yet. Say hello!
                  </p>
                )}

              <div className="space-y-3">
                {messages.map((message) => {
                  const isOwn =
                    message.senderId
                    !== selectedConversation.otherParticipantId;

                  return (
                    <div
                      key={message.id}
                      className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[82%] rounded-2xl px-4 py-2.5 shadow-sm sm:max-w-[70%] ${
                          isOwn
                            ? `rounded-br-md ${colors.sentMessage}`
                            : "rounded-bl-md bg-white text-slate-800"
                        }`}
                      >
                        <p className="break-words text-sm leading-relaxed">
                          {message.content}
                        </p>
                        <p
                          className={`mt-1 text-right text-[10px] ${
                            isOwn ? colors.sentTime : "text-slate-400"
                          }`}
                        >
                          {new Date(message.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            </div>

            <div className="border-t border-slate-200 bg-white p-3 text-slate-900 sm:p-4">
              {!connected && connectionError && (
                <p className="mb-2 text-xs text-amber-700">
                  {connectionError}
                </p>
              )}

              {sendError && (
                <p className="mb-2 text-xs text-red-600">
                  {sendError}
                </p>
              )}

              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <label htmlFor="chat-message" className="sr-only">
                  Message
                </label>
                <input
                  id="chat-message"
                  type="text"
                  value={draft}
                  maxLength={2000}
                  placeholder="Write a message..."
                  onChange={(event) => {
                    setDraft(event.target.value);
                    setSendError(null);
                  }}
                  className={`min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 ${colors.inputFocus}`}
                />
                <button
                  type="submit"
                  disabled={!connected || !draft.trim()}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white transition disabled:cursor-not-allowed disabled:opacity-40 ${colors.sendButton}`}
                  aria-label="Send message"
                >
                  <Send size={18} />
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
