export async function createBooking(payload) {
    const res = await fetch("/api/booking/create", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    const text = await res.text();

    if (!res.ok)
        throw new Error(text || "Failed to create booking");

    return text;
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