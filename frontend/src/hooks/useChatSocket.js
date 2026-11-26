import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Client } from "@stomp/stompjs";

export function useChatSocket(onMessage) {
  const clientRef = useRef(null);
  const subscriptionRef = useRef(null);
  const [connectionStatus, setConnectionStatus] = useState("connecting");
  const [connectionError, setConnectionError] = useState(null);
  const onMessageRef = useRef(onMessage);

  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    const websocketProtocol =
      window.location.protocol === "https:" ? "wss:" : "ws:";

    const client = new Client({
      brokerURL:
        `${websocketProtocol}//${window.location.host}/ws-chat`,

      reconnectDelay: 5000,

      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,

      onConnect: () => {
        setConnectionStatus("connected");
        setConnectionError(null);

        subscriptionRef.current?.unsubscribe();

        subscriptionRef.current = client.subscribe(
          "/user/queue/messages",
          (frame) => {
            try {
              const message = JSON.parse(frame.body);
              onMessageRef.current?.(message);
            } catch (error) {
              console.error(
                "Invalid WebSocket message:",
                error
              );
            }
          }
        );
      },

      onDisconnect: () => {
        setConnectionStatus("disconnected");
      },
      onWebSocketClose: () => {
        subscriptionRef.current = null;

        if (client.active) {
          setConnectionStatus("reconnecting");
          setConnectionError(
            "Real-time connection was lost. Reconnecting..."
          );
        } else {
          setConnectionStatus("disconnected");
        }
      },
      onWebSocketError: (error) => {
        console.error("WebSocket error:", error);
        setConnectionError(
          "Unable to connect to real-time chat."
        );
      },

      onStompError: (frame) => {
        console.error(
          "STOMP error:",
          frame.headers.message,
          frame.body
        );
        setConnectionStatus("reconnecting");
        setConnectionError(
          frame.headers.message || "The chat server reported an error."
        );
      },
    });

    clientRef.current = client;
    client.activate();

    return () => {
      subscriptionRef.current?.unsubscribe();
      subscriptionRef.current = null;
      client.deactivate();
      clientRef.current = null;
    };
  }, []);

  const sendMessage = useCallback(
    (conversationId, content) => {
      const normalizedContent = content.trim();

      if (
        connectionStatus !== "connected"
        || !clientRef.current?.connected
        || !conversationId
        || !normalizedContent
      ) {
        return false;
      }

      try {
        clientRef.current.publish({
          destination: "/app/chat.send",
          body: JSON.stringify({
            conversationId,
            content: normalizedContent,
          }),
        });
      } catch (error) {
        console.error("Failed to send WebSocket message:", error);
        setConnectionError(
          "Message could not be sent. Please try again."
        );
        return false;
      }

      return true;
    },
    [connectionStatus]
  );

  return {
    connected: connectionStatus === "connected",
    connectionStatus,
    connectionError,
    sendMessage,
  };
}
