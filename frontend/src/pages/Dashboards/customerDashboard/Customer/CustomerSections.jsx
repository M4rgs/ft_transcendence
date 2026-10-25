import { useState } from "react";

import DashboardPage from "./DashboardPage";
import BookingDetail from "./BookingDetail"
import MapPage from "./MapPage";


export const worker = [
  {
    id: 1,
    name: "Ahmed Benali",
    profession: "Electrician",
    rating: 4.9,
    photo:
      "https://www.gravatar.com/avatar/2c7d99fe281ecd3bcd65ab915bac6dd5?s=250",
    reviews: 124,
    price: 150,
    experience: 6,
    Maximumprice: 800,
    Minimumprice: 450,
    distance: 0.4,
    available: true,
    location: "Near your location",
    reliability: 92,
    isVerified: true,
    availableSlots: [
      {
        id: 0,
        start: "2026-10-25T10:00",
        end: "2026-10-25T18:00",
      },
    ],
    latitude: 32.8791,
    longitude: -6.9075,
  },
  {
    id: 2,
    name: "Yassine Amrani",
    profession: "Plumber",
    rating: 4.8,
    photo:
      "https://www.gravatar.com/avatar/2c7d99fe281ecd3bcd65ab915bac6dd5?s=250",
    reviews: 98,
    price: 120,
    experience: 4,
    distance: 0.8,
    Maximumprice: 650,
    Minimumprice: 150,
    available: true,
    location: "Near your location",
    reliability: 92,
    isVerified: true,
    availableSlots: [
      {
        start: "2026-10-26T12:00",
        end: "2026-10-26T17:00",
      },
    ],
    latitude: 32.8749,
    longitude: -6.9038,
  },
  {
    id: 3,
    name: "Omar Idrissi",
    profession: "Painter",
    rating: 4.7,
    photo:
      "https://www.gravatar.com/avatar/2c7d99fe281ecd3bcd65ab915bac6dd5?s=250",
    reviews: 76,
    price: 200,
    experience: 8,
    Maximumprice: 500,
    Minimumprice: 200,
    distance: 1.2,
    available: false,
    reliability: 92,
    isVerified: true,
    availableSlots: [
      {
        start: "2026-10-26T12:00",
        end: "2026-10-26T20:00",
      },
    ],
    location: "Near your location",
    latitude: 32.8812,
    longitude: -6.9121,
  },
  {
    id: 4,
    name: "Ahmed Benali",
    profession: "other",
    rating: 5.0,
    photo:
      "https://www.gravatar.com/avatar/2c7d99fe281ecd3bcd65ab915bac6dd5?s=250",
    reviews: 124,
    price: 150,
    Maximumprice: 800,
    Minimumprice: 100,
    experience: 6,
    distance: 0.4,
    available: true,
    location: "Near your location",
    reliability: 92,
    isVerified: true,
    availableSlots: [
      {
        start: "2026-10-25T010:00",
        end: "2026-10-25T18:00",
      },
    ],
    latitude: 32.8781,
    longitude: -6.9000,
  },
];

export const bookings = [
  {
    id: 101,
    workerId: 1,
    worker: worker[0],
    service: "Electrical repair",
    status: "completed",
    date: "2026-10-10",
    time: "10:00",
    price: 300,
    address: "Maarif, Casablanca",
  },
  {
    id: 102,
    workerId: 2,
    worker: worker[1],
    service: "Electrical repair",
    status: "disputed",
    date: "2026-10-10",
    time: "10:00",
    price: 300,
    address: "Gauthier, Casablanca",
  },
];

export const demoBookings = [
  ...bookings,
  {
    ...bookings[1],
    id: "BK-2404",
    date: "8 May 2026",
    service: "Bedroom repainting",
    price: 520,
  },
  {
    ...bookings[0],
    id: "BK-2391",
    date: "2 May 2026",
    service: "Lighting installation",
    price: 350,
  },
];




export default function CustomerSections({page, navigate, onOpenWorker, editProfileRequest, userLocation, cityName,  onEditingHandled, }){

    const [bookingDetail, setBookingDetail] = useState(null);
    const content = {
        dashboard: <DashboardPage navigate={navigate} onOpenWorker={onOpenWorker} onOpenBooking={setBookingDetail} cityName={cityName} />,
        map: <MapPage onOpenWorker={onOpenWorker} workers={worker} userLocation={userLocation} cityName={cityName} />
    }
    console.log("CustomerSections", cityName);
    return (

        <>
            {content[page]}
            {bookingDetail && (
                <BookingDetail 
                    booking={bookingDetail}
                    onClose={() => setBookingDetail(null)}
                    navigate={navigate}
                />
            )}
        </>

    );

}