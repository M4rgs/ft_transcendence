import { useState } from "react";

import DashboardPage from "./DashboardPage";



export default function CustomerSections({page, navigate, onOpenWorker, editProfileRequest, onEditingHandled}){

    const [BookingDetail, setBookingDetail] = useState(null);
    const content = {
        dashboard: <DashboardPage navigate={navigate} onOpenWorker={onOpenWorker} onOpenBooking={setBookingDetail} />
    }
    
    return (

        <>
            {content[page]}
        </>

    );

}