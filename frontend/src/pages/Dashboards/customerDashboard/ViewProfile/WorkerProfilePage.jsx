import { useNavigate, useParams } from "react-router-dom";

import { worker as workers } from "../Customer/CustomerSections";
import Wunavailable from "./Wunavailable";
import WorkerProfile from "./WorkerProfile";



// request fetch for the profile page to get the info 


export default function WorkerProfilePage() {

    
    const { workerId } = useParams();
    const navigate = useNavigate();
    const worker = workers.find((item) => String(item.id) === String(workerId));

    if (!worker || !worker.isVerified) {
       return  ( <Wunavailable /> );
    }


    const handleBack = () => {
        navigate(-1);
    };

    const handleBook = () => {
        navigate(`/customer/workers/${workerId}/book`);
    };

    const handleChat = () => {

        navigate(`/customer/messages?workerId=${workerId}`);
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


