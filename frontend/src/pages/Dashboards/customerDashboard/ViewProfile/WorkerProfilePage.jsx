import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { workerService } from "../services/workerService";
import Wunavailable from "./Wunavailable";
import WorkerProfile from "./WorkerProfile";

export default function WorkerProfilePage() {
    const { workerId } = useParams();
    const [worker, setWorker] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const [reviewState, setReviewState] = useState(null);

    useEffect(() => {
        const controller = new AbortController();
        let isMounted = true;
        setReviewState(null);
        workerService.getWorkerReviews(workerId, controller.signal)
            .then((reviews) => {
                if (isMounted) setReviewState({ reviews });
            })
            .catch(() => {
                if (isMounted) setReviewState({ error: true });
            });
        setLoading(true);

        workerService.getWorkerById(workerId)
            .then((data) => {
                if (isMounted && data) {
                    setWorker(data);
                }
            })
            .catch(() => {
                if (isMounted) {
                    setWorker(null);
                }
            })
            .finally(() => {
                if (isMounted) {
                    setLoading(false);
                }
            });

        return () => {
            isMounted = false;
            controller.abort();
        };
    }, [workerId]);

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
                Loading worker profile...
            </div>
        );
    }

    if (!worker || !worker.isVerified) {
        return <Wunavailable />;
    }
    const handleBack = () => {
        navigate(-1);
    };

    const handleBook = () => {
        window.location.href = `/booking?id=${worker.id}`;
    };

    const handleChat = () => {
        navigate(
            `/CustomerDashboard?section=messages&recipientId=${workerId}`
        );
    };

    return (
        <WorkerProfile
            worker={worker}
            reviewState={reviewState}
            onBack={handleBack}
            onBook={handleBook}
            onChat={handleChat}
        />
    );
}
