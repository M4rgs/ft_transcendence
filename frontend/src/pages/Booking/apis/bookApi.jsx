export async function createBooking(payload) {
  const response = await fetch("/api/booking/create", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok)
    throw new Error(await response.text());

  return response.text();
}

export async function uploadBookingPhotos(files) {
  const payload = new FormData();
  files.forEach((file) => payload.append("photos", file));

  const response = await fetch("/api/booking/photos", {
    method: "POST",
    credentials: "include",
    body: payload,
  });

  if (!response.ok)
    throw new Error(await response.text());

  return response.json();
}

export async function deleteBookingPhoto(photoId) {
  const response = await fetch(`/api/booking/photos/${photoId}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!response.ok)
    throw new Error(await response.text());
}

export async function workerReply(bookingId, reply) {
    const payload = {
        bookingId: bookingId,
        reply: reply
    };

    const res = await fetch("/api/booking/workerReply", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });
    console.log(JSON.stringify(payload));
    const text = await res.text();

    if (!res.ok)
        throw new Error(text || "Failed to reply");

    return text;
}