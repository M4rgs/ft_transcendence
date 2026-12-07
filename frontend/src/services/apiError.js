const statusMessages = {
  400: "The request was invalid. Check the information and try again.",
  401: "Your session has expired. Please sign in again.",
  403: "You don't have permission to do that.",
  404: "The requested information could not be found.",
  409: "This action conflicts with the current data.",
  422: "The information could not be processed. Check it and try again.",
  429: "Too many requests. Please wait a moment and try again.",
};

const getMessageFromBody = (body) => {
  if (typeof body === "string") return body.trim();
  if (!body || typeof body !== "object") return "";

  const candidates = [
    body.message,
    body.detail,
    body.error?.message,
    typeof body.error === "string" && !(typeof body.status === "number" && typeof body.path === "string") ? body.error : "",
  ];

  return candidates.find(
    (message) => typeof message === "string" && message.trim()
  )?.trim() ?? "";
};

/** Read a failed fetch response and return a useful message for the UI. */
export const getApiErrorMessage = async (
  response,
  fallbackMessage = "Something went wrong. Please try again."
) => {
  let bodyMessage = "";

  try {
    const rawBody = await response.text();
    if (rawBody) {
      try {
        bodyMessage = getMessageFromBody(JSON.parse(rawBody));
      } catch {
        const plainText = rawBody.trim();
        if (!plainText.startsWith("<")) bodyMessage = plainText;
      }
    }
  } catch {
    // Fall back to the HTTP status message when the body cannot be read.
  }

  if (bodyMessage) return bodyMessage;
  if (statusMessages[response.status]) return statusMessages[response.status];
  if (response.status >= 500) {
    return "The service is temporarily unavailable. Please try again later.";
  }

  return fallbackMessage;
};
