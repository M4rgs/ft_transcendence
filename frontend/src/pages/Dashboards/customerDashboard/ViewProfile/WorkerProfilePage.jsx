import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { worker as mockWorkers } from "../data/mockData";
import { workerService } from "../services/workerService";
import Wunavailable from "./Wunavailable";
import WorkerProfile from "./WorkerProfile";

export default function WorkerProfilePage() {
    const { workerId } = useParams();
    const navigate = useNavigate();
    const [worker, setWorker] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        setLoading(true);

        workerService.getWorkerById(workerId)
            .then((data) => {
                if (isMounted && data) {
                    setWorker(data);
                }
            })
            .catch(() => {
                if (isMounted) {
                    const fallback = mockWorkers.find((item) => String(item.id) === String(workerId));
                    setWorker(fallback || null);
                }
            })
            .finally(() => {
                if (isMounted) {
                    setLoading(false);
                }
            });

        return () => {
            isMounted = false;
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
        navigate(`/customer/workers/${workerId}/book`);
    };

    const handleChat = () => {
        navigate(
            `/CustomerDashboard?section=messages&recipientId=${workerId}`
        );
    };

    return (
        <WorkerProfile
            worker={worker}
            onBack={handleBack}
            onBook={handleBook}
            onChat={handleChat}
        />
    );
}
