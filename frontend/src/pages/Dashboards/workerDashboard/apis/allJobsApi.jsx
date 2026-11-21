export const getFormattedJobs = async () => {
    try {
        const response = await fetch("/api/worker/profile/getAllJobs", {
            method: "GET",
            credentials: "include"
        });

        if (!response.ok)
            throw new Error("Failed to fetch jobs");

        const jobs = await response.json();
        return jobs.map(job => {
            const date = new Date(job.scheduledAt);
            const today = new Date();
            const tomorrow = new Date();
            tomorrow.setDate(today.getDate() + 1);

            const isSameDay = (d1, d2) =>
                d1.toDateString() === d2.toDateString();

            let formattedDate = date.toLocaleDateString();

            if (isSameDay(date, today))
                formattedDate = "Today";
            else if (isSameDay(date, tomorrow))
                formattedDate = "Tomorrow";

            return {
                id: job.id,
                clientId: job.customerId,
                customer: `Client #${job.customerId}`,
                service: job.service,
                date: formattedDate,
                time: date.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit"
                }),
                location: job.location,
                distance: null,
                price: `${job.price} ${job.currency}`,
                status: job.status,
                reviewRating: job.reviewRating,
                reviewText: job.reviewText,
                cancellation_reason: job.cancellation_reason,
                completedAt: job.completedAt,
                scheduledAt: job.scheduledAt,
                description: job.description
            };
        });
    } catch (error) {
        console.error("Error fetching jobs:", error);
        return [];
    }
};