async function readResponse(response) {
  if (response.ok) {
    return response.json();
  }

  const contentType =
    response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    const body = await response.json();

    throw new Error(
      body.message
      ?? body.detail
      ?? `Request failed (${response.status})`
    );
  }

  const text = await response.text();

  throw new Error(
    text || `Request failed (${response.status})`
  );
}

export async function getConversations(
  page = 0,
  size = 20
) {
  const params = new URLSearchParams({
    page: String(page),
    size: String(size),
  });

  const response = await fetch(
    `/api/chat/conversations?${params}`,
    {
      credentials: "include",
    }
  );

  return readResponse(response);
}

export async function getMessages(
  conversationId,
  page = 0,
  size = 30
) {
  const params = new URLSearchParams({
    page: String(page),
    size: String(size),
  });

  const response = await fetch(
    `/api/chat/conversations/${conversationId}/messages?${params}`,
    {
      credentials: "include",
    }
  );

  return readResponse(response);
}

export async function findOrCreateConversation(
  recipientId
) {
  const response = await fetch(
    "/api/chat/conversations",
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        recipientId,
      }),
    }
  );

  return readResponse(response);
}

export async function markConversationAsRead(
  conversationId
) {
  const response = await fetch(
    `/api/chat/conversations/${conversationId}/read`,
    {
      method: "PATCH",
      credentials: "include",
    }
  );

  return readResponse(response);
}