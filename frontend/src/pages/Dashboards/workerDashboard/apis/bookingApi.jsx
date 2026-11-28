export const RejectBooking = async (id, setJobRequests) => {
    try {
        const res = await fetch(`/api/booking/reject?id=${id}`, {
            method: "PATCH",
            credentials: "include"
        });

        if (!res.ok) {
            const message = await res.text();
            throw new Error(message || "Reject failed");
        }

        setJobRequests(prev =>
            prev.filter(job => String(job.id) !== String(id))
        );

        return true;

    } catch (err) {
        console.error("Booking rejection error:", err);
        return false;
    }
};

export const AcceptBooking = async (id, setJobRequests) => {
    try {
        const res = await fetch(`/api/booking/accept?id=${id}`, {
            method: "PATCH",
            credentials: "include"
        });

        if (!res.ok) {
            const message = await res.text();
            throw new Error(message || "accept failed");
        }

        setJobRequests(prev =>
            prev.filter(job => String(job.id) !== String(id))
        );

        return true;

    } catch (err) {
        console.error("Booking accepting error:", err);
        return false;
    }
};


export const CompleteBooking = async (id, setJobProgress) => {
    try {
        const res = await fetch(`/api/booking/complete?id=${id}`, {
            method: "PATCH",
            credentials: "include"
        });

        if (!res.ok) {
            const message = await res.text();
            throw new Error(message || "complete failed");
        }

        setJobProgress(prev =>
            prev.filter(job => String(job.id) !== String(id))
        );

        return true;

    } catch (err) {
        console.error("Booking completing error:", err);
        return false;
    }
};
