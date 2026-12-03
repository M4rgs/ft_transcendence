
export const getFormattedJobs = async () => {
    try {
        const response = await fetch("/api/worker/profile/getAllJobs", {
            method: "GET",
            credentials: "include"
        });

        if (!response.ok)
            throw new Error("Failed to fetch jobs");

        const jobs = await response.json();

        if (!Array.isArray(jobs))
            throw new Error("Invalid jobs response");

        const today = new Date();
        const tomorrow = new Date();
        tomorrow.setDate(today.getDate() + 1);

        const isSameDay = (d1, d2) =>
            d1.toDateString() === d2.toDateString();

        return jobs
            .filter(job => job !== null)
            .map(job => {
                const date = job.scheduledAt
                    ? new Date(job.scheduledAt)
                    : null;

                let formattedDate = "Not scheduled";
                let formattedTime = "N/A";

                if (date && !isNaN(date.getTime())) {
                    formattedDate = date.toLocaleDateString();

                    if (isSameDay(date, today))
                        formattedDate = "Today";
                    else if (isSameDay(date, tomorrow))
                        formattedDate = "Tomorrow";

                    formattedTime = date.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit"
                    });
                }

                return {
                    id: job.id,
                    clientId: job.customer?.userId ?? job.customerId ?? null,
                    customer: job.customer
                        ? `${job.customer.firstname ?? ""} ${job.customer.lastname ?? ""}`.trim()
                        : "Unknown customer",
                    service: job.service,
                    customerPhoto: job.customer?.photo ? `/api/customer/profile/avatar/${job.customer.userId}/${job.customer.photo.split("/").pop()}` : null,
                    date: formattedDate,
                    time: formattedTime,
                    location: job.location,
                    distance: null,
                    price: `${job.price ?? 0} ${job.currency ?? "MAD"}`,
                    status: job.status,
                    reviewRating: job.reviewRating,
                    reviewText: job.reviewText,
                    cancellation_reason: job.cancellation_reason,
                    completedAt: job.completed_at,
                    scheduledAt: job.scheduledAt,
                    description: job.description,
                    photos: Array.isArray(job.photos) ? job.photos : [],
                    reviewTextCustomer: job.reviewTextCustomer,
                    projectId:job.projectId,
                    companyId:job.companyId
                };
            });
    } catch (error) {
        console.error("Error fetching jobs:", error);
        return [];
    }
};
