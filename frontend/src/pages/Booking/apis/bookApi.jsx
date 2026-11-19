

export async function createBooking(payload) {
    const res = await fetch("/api/booking/create", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    if (!res.ok) {
        let message = "Failed to create booking";
        try {
            const err = await res.json();
            message = err.message || message;
        } catch {
        }
        throw new Error(message);
    }

    const text = await res.text();
    return text ? JSON.parse(text) : null;
}