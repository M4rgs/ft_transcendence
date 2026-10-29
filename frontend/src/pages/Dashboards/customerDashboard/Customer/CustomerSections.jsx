import { useState } from "react";

import DashboardPage from "./DashboardPage";
import BookingDetail from "./BookingDetail"
import MapPage from "./MapPage";



export const worker = [
    {
    id: 2,
    name: "Youssef El Amrani",
    profession: "Plumber",
    rating: 4.8,
    photo: "https://i.pravatar.cc/250?img=12",
    reviews: 100,
    ratingStats: {
      totalReviews: 50,
      distribution: {
        5:  30,
        4:  12,
        3:  4,
        2:  1,
        1:  1
      }
    },
    price: 200,
    experience: 7,
    Maximumprice: 700,
    Minimumprice: 200,
    distance: 2.1,
    available: false,
    location: "Maarif, Casablanca",
    reliability: 95,
    isVerified: true,
    jobsCompleted: 100,
    about: "Experienced Electrician serving homes and small businesses across Casablanca. Known for clear estimates, careful work, dependable arrival times and practical explanations before each service",
    skills: [
      {
        id: 0,
        skill: "Electrical installation",
      },
      {
        id: 1,
        skill: "Home wiring",
      },
      {
        id: 2,
        skill: "Lighting",
      },
      {
        id: 3,
        skill: "Panel upgrades",
      },
      {
        id: 4,
        skill: "Troubleshooting",
      }
    ],
    availableSlots: [
      {
        id: 0,
        start: "2026-10-26T09:00",
        end: "2026-10-26T18:00",
      },
    ],
    latitude: 33.5898,
    longitude: -7.6327,
  },
  {
    id: 3,
    name: "Salma Idrissi",
    profession: "Painter",
    rating: 4.7,
    photo: "https://i.pravatar.cc/250?img=47",
    reviews: 76,
    ratingStats: {
      average: 4.8,
      totalReviews: 98,
      distribution: {
        5: 80,
        4:  12,
        3:  4,
        2:  1,
        1:  1
      }
    },
    price: 180,
    experience: 5,
    Maximumprice: 600,
    Minimumprice: 180,
    distance: 3.4,
    available: true,
    location: "Ain Diab, Casablanca",
    reliability: 91,
    isVerified: true,
    jobsCompleted: 100,
    about: "Experienced Electrician serving homes and small businesses across Casablanca. Known for clear estimates, careful work, dependable arrival times and practical explanations before each service",
    skills: [
      {
        id: 0,
        skill: "Electrical installation",
      },
      {
        id: 1,
        skill: "Home wiring",
      },
      {
        id: 2,
        skill: "Lighting",
      },
      {
        id: 3,
        skill: "Panel upgrades",
      },
      {
        id: 4,
        skill: "Troubleshooting",
      }
    ],
    availableSlots: [
      {
        id: 0,
        start: "2026-10-26T08:00",
        end: "2026-10-26T17:00",
      },
    ],
    latitude: 33.5905,
    longitude: -7.6729,
  },
  {
    id: 4,
    name: "hamza rami",
    profession: "Plumber",
    rating: 4.6,
    photo: "https://i.pravatar.cc/250?img=13",
    reviews: 54,
    ratingStats: {
      average: 4.8,
      totalReviews: 98,
      distribution: {
        5: 80,
        4:  12,
        3:  4,
        2:  1,
        1:  1
      }
    },
    price: 250,
    experience: 4,
    Maximumprice: 800,
    Minimumprice: 250,
    distance: 4.2,
    available: false,
    location: "Sidi Maarouf, Casablanca",
    reliability: 87,
    jobsCompleted: 100,
    about: "Experienced Electrician serving homes and small businesses across Casablanca. Known for clear estimates, careful work, dependable arrival times and practical explanations before each service",
    skills: [
      {
        id: 0,
        skill: "Electrical installation",
      },
      {
        id: 1,
        skill: "Home wiring",
      },
      {
        id: 2,
        skill: "Lighting",
      },
      {
        id: 3,
        skill: "Panel upgrades",
      },
      {
        id: 4,
        skill: "Troubleshooting",
      }
    ],
    isVerified: false,
    availableSlots: [],
    latitude: 33.5307,
    longitude: -7.6474,
  },

  // =========================
  // RABAT
  // =========================
  {
    id: 5,
    name: "Omar Alaoui",
    profession: "Plumber",
    rating: 4.9,
    photo: "https://i.pravatar.cc/250?img=14",
    reviews: 143,
    ratingStats: {
      average: 4.8,
      totalReviews: 98,
      distribution: {
        5: 80,
        4:  12,
        3:  4,
        2:  1,
        1:  1
      }
    },
    price: 220,
    experience: 9,
    Maximumprice: 750,
    Minimumprice: 220,
    distance: 1.2,
    available: true,
    location: "Agdal, Rabat",
    reliability: 98,
    isVerified: true,
    jobsCompleted: 100,
    about: "Experienced Electrician serving homes and small businesses across Casablanca. Known for clear estimates, careful work, dependable arrival times and practical explanations before each service",
    skills: [
      {
        id: 0,
        skill: "Electrical installation",
      },
      {
        id: 1,
        skill: "Home wiring",
      },
      {
        id: 2,
        skill: "Lighting",
      },
      {
        id: 3,
        skill: "Panel upgrades",
      },
      {
        id: 4,
        skill: "Troubleshooting",
      }
    ],
    availableSlots: [
      {
        id: 0,
        start: "2026-10-26T09:00",
        end: "2026-10-26T19:00",
      },
    ],
    latitude: 33.9977,
    longitude: -6.8498,
  },
  {
    id: 6,
    name: "Imane Benjelloun",
    profession: "Painter",
    rating: 4.8,
    photo: "https://i.pravatar.cc/250?img=44",
    reviews: 87,
    ratingStats: {
      average: 4.8,
      totalReviews: 98,
      distribution: {
        5: 80,
        4:  12,
        3:  4,
        2:  1,
        1:  1
      }
    },
    price: 170,
    experience: 6,
    Maximumprice: 650,
    Minimumprice: 170,
    distance: 2.5,
    available: true,
    location: "Hassan, Rabat",
    reliability: 94,
    isVerified: true,
    jobsCompleted: 100,
    about: "Experienced Electrician serving homes and small businesses across Casablanca. Known for clear estimates, careful work, dependable arrival times and practical explanations before each service",
    skills: [
      {
        id: 0,
        skill: "Electrical installation",
      },
      {
        id: 1,
        skill: "Home wiring",
      },
      {
        id: 2,
        skill: "Lighting",
      },
      {
        id: 3,
        skill: "Panel upgrades",
      },
      {
        id: 4,
        skill: "Troubleshooting",
      }
    ],
    availableSlots: [
      {
        id: 0,
        start: "2026-10-26T08:30",
        end: "2026-10-26T17:30",
      },
    ],
    latitude: 34.0232,
    longitude: -6.8326,
  },
  {
    id: 7,
    name: "Mehdi Chraibi",
    profession: "Carpenter",
    rating: 4.5,
    photo: "https://i.pravatar.cc/250?img=15",
    reviews: 39,
    ratingStats: {
      average: 4.8,
      totalReviews: 98,
      distribution: {
        5: 80,
        4:  12,
        3:  4,
        2:  1,
        1:  1
      }
    },
    price: 300,
    experience: 3,
    Maximumprice: 900,
    Minimumprice: 300,
    distance: 5.1,
    available: true,
    location: "Hay Riad, Rabat",
    reliability: 85,
    isVerified: false,
    jobsCompleted: 100,
    about: "Experienced Electrician serving homes and small businesses across Casablanca. Known for clear estimates, careful work, dependable arrival times and practical explanations before each service",
    skills: [
      {
        id: 0,
        skill: "Electrical installation",
      },
      {
        id: 1,
        skill: "Home wiring",
      },
      {
        id: 2,
        skill: "Lighting",
      },
      {
        id: 3,
        skill: "Panel upgrades",
      },
      {
        id: 4,
        skill: "Troubleshooting",
      }
    ],
    availableSlots: [
      {
        id: 0,
        start: "2026-10-26T10:00",
        end: "2026-10-26T16:00",
      },
    ],
    latitude: 33.9567,
    longitude: -6.8665,
  },

  // =========================
  // TANGIER
  // =========================
  {
    id: 8,
    name: "Amine Tazi",
    profession: "Electrician",
    rating: 4.9,
    photo: "https://i.pravatar.cc/250?img=11",
    reviews: 112,
    ratingStats: {
      average: 4.8,
      totalReviews: 98,
      distribution: {
        5: 80,
        4:  12,
        3:  4,
        2:  1,
        1:  1
      }
    },
    price: 230,
    experience: 8,
    Maximumprice: 850,
    Minimumprice: 230,
    distance: 1.8,
    available: true,
    location: "Iberia, Tangier",
    reliability: 96,
    isVerified: true,
    jobsCompleted: 100,
    about: "Experienced Electrician serving homes and small businesses across Casablanca. Known for clear estimates, careful work, dependable arrival times and practical explanations before each service",
    skills: [
      {
        id: 0,
        skill: "Electrical installation",
      },
      {
        id: 1,
        skill: "Home wiring",
      },
      {
        id: 2,
        skill: "Lighting",
      },
      {
        id: 3,
        skill: "Panel upgrades",
      },
      {
        id: 4,
        skill: "Troubleshooting",
      }
    ],
    availableSlots: [
      {
        id: 0,
        start: "2026-10-26T09:00",
        end: "2026-10-26T18:00",
      },
    ],
    latitude: 35.7771,
    longitude: -5.8124,
  },
  {
    id: 9,
    name: "Khadija Bennani",
    profession: "Cleaner",
    rating: 4.7,
    photo: "https://i.pravatar.cc/250?img=45",
    reviews: 63,
    ratingStats: {
      average: 4.8,
      totalReviews: 98,
      distribution: {
        5: 80,
        4:  12,
        3:  4,
        2:  1,
        1:  1
      }
    },
    price: 150,
    experience: 5,
    Maximumprice: 500,
    Minimumprice: 150,
    distance: 3.0,
    available: true,
    location: "Malabata, Tangier",
    reliability: 92,
    isVerified: true,
    jobsCompleted: 100,
    about: "Experienced Electrician serving homes and small businesses across Casablanca. Known for clear estimates, careful work, dependable arrival times and practical explanations before each service",
    skills: [
      {
        id: 0,
        skill: "Electrical installation",
      },
      {
        id: 1,
        skill: "Home wiring",
      },
      {
        id: 2,
        skill: "Lighting",
      },
      {
        id: 3,
        skill: "Panel upgrades",
      },
      {
        id: 4,
        skill: "Troubleshooting",
      }
    ],
    availableSlots: [
      {
        id: 0,
        start: "2026-10-26T08:00",
        end: "2026-10-26T16:00",
      },
    ],
    latitude: 35.7765,
    longitude: -5.7771,
  },
  {
    id: 10,
    name: "Anas Lahlou",
    profession: "Carpenter",
    rating: 4.6,
    photo: "https://i.pravatar.cc/250?img=16",
    reviews: 48,
    ratingStats: {
      average: 4.8,
      totalReviews: 98,
      distribution: {
        5: 80,
        4:  12,
        3:  4,
        2:  1,
        1:  1
      }
    },
    price: 280,
    experience: 6,
    Maximumprice: 800,
    Minimumprice: 280,
    distance: 4.4,
    available: false,
    location: "Bni Makada, Tangier",
    reliability: 88,
    isVerified: false,
    jobsCompleted: 100,
    about: "Experienced Electrician serving homes and small businesses across Casablanca. Known for clear estimates, careful work, dependable arrival times and practical explanations before each service",
    skills: [
      {
        id: 0,
        skill: "Electrical installation",
      },
      {
        id: 1,
        skill: "Home wiring",
      },
      {
        id: 2,
        skill: "Lighting",
      },
      {
        id: 3,
        skill: "Panel upgrades",
      },
      {
        id: 4,
        skill: "Troubleshooting",
      }
    ],
    availableSlots: [],
    latitude: 35.7545,
    longitude: -5.8302,
  },
  {
    id: 11,
    name: "Ahmed Benali",
    profession: "Electrician",
    rating: 4.9, // should calculate in backend 
    photo:
      "https://www.gravatar.com/avatar/2c7d99fe281ecd3bcd65ab915bac6dd5?s=250",
    reviews: 124,
    ratingStats: {
      average: 4.8,
      totalReviews: 98,
      distribution: {
        5: 80,
        4:  12,
        3:  4,
        2:  1,
        1:  1
      }
    },
    about: "Experienced Electrician serving homes and small businesses across Casablanca. Known for clear estimates, careful work, dependable arrival times and practical explanations before each service",
    price: 150,
    experience: 6,
    Maximumprice: 800,
    Minimumprice: 100,
    jobsCompleted: 100,
    distance: 0.4,
    available: true,
    location: "Near your location",
    reliability: 92,
    isVerified: true,
    skills: [
      {
        id: 0,
        skill: "Electrical installation",
      },
      {
        id: 1,
        skill: "Home wiring",
      },
      {
        id: 2,
        skill: "Lighting",
      },
      {
        id: 3,
        skill: "Panel upgrades",
      },
      {
        id: 4,
        skill: "Troubleshooting",
      }
    ],
    availableSlots: [
      {
        id: 0,
        start: "2026-10-25T10:00",
        end: "2026-10-25T18:00",
      },
      {
        id: 1,
        start: "2026-10-26T09:00",
        end: "2026-10-26T13:00",
      },
    ],
    latitude: 32.8791,
    longitude: -6.9075,
  },
  {
    id: 12,
    name: "Yassine Amrani",
    profession: "Plumber",
    rating: 4.8,
    photo:
      "https://www.gravatar.com/avatar/2c7d99fe281ecd3bcd65ab915bac6dd5?s=250",
    reviews: 98,
    ratingStats: {
      average: 4.8,
      totalReviews: 98,
      distribution: {
        5: 80,
        4:  12,
        3:  4,
        2:  1,
        1:  1
      }
    },
    price: 120,
    experience: 4,
    distance: 0.8,
    Maximumprice: 650,
    Minimumprice: 150,
    available: true,
    location: "Near your location",
    reliability: 92,
    isVerified: true,
    jobsCompleted: 100,
    about: "Experienced Electrician serving homes and small businesses across Casablanca. Known for clear estimates, careful work, dependable arrival times and practical explanations before each service",
    skills: [
      {
        id: 0,
        skill: "Electrical installation",
      },
      {
        id: 1,
        skill: "Home wiring",
      },
      {
        id: 2,
        skill: "Lighting",
      },
      {
        id: 3,
        skill: "Panel upgrades",
      },
      {
        id: 4,
        skill: "Troubleshooting",
      }
    ],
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
    id: 13,
    name: "Omar Idrissi",
    profession: "Painter",
    rating: 4.7,
    photo:
      "https://www.gravatar.com/avatar/2c7d99fe281ecd3bcd65ab915bac6dd5?s=250",
    reviews: 76,
    ratingStats: {
      average: 4.8,
      totalReviews: 98,
      distribution: {
        5: 80,
        4:  12,
        3:  4,
        2:  1,
        1:  1
      }
    },
    price: 200,
    experience: 8,
    Maximumprice: 500,
    Minimumprice: 200,
    distance: 1.2,
    available: false,
    reliability: 92,
    isVerified: true,
    jobsCompleted: 100,
    about: "Experienced Electrician serving homes and small businesses across Casablanca. Known for clear estimates, careful work, dependable arrival times and practical explanations before each service",
    skills: [
      {
        id: 0,
        skill: "Electrical installation",
      },
      {
        id: 1,
        skill: "Home wiring",
      },
      {
        id: 2,
        skill: "Lighting",
      },
      {
        id: 3,
        skill: "Panel upgrades",
      },
      {
        id: 4,
        skill: "Troubleshooting",
      }
    ],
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
    id: 14,
    name: "Ahmed Benali",
    profession: "other",
    rating: 5.0,
    photo:
      "https://www.gravatar.com/avatar/2c7d99fe281ecd3bcd65ab915bac6dd5?s=250",
    reviews: 124,
    ratingStats: {
      average: 4.8,
      totalReviews: 98,
      distribution: {
        5: 80,
        4:  12,
        3:  4,
        2:  1,
        1:  1
      }
    },
    price: 150,
    Maximumprice: 800,
    Minimumprice: 100,
    experience: 6,
    distance: 0.4,
    available: true,
    location: "Near your location",
    reliability: 92,
    isVerified: true,
    jobsCompleted: 100,
    about: "Experienced Electrician serving homes and small businesses across Casablanca. Known for clear estimates, careful work, dependable arrival times and practical explanations before each service",
    skills: [
      {
        id: 0,
        skill: "Electrical installation",
      },
      {
        id: 1,
        skill: "Home wiring",
      },
      {
        id: 2,
        skill: "Lighting",
      },
      {
        id: 3,
        skill: "Panel upgrades",
      },
      {
        id: 4,
        skill: "Troubleshooting",
      }
    ],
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
        dashboard: <DashboardPage navigate={navigate} onOpenWorker={onOpenWorker} workers={worker} onOpenBooking={setBookingDetail} cityName={cityName} />,
        map: <MapPage onOpenWorker={onOpenWorker} workers={worker} userLocation={userLocation} cityName={cityName} />,
    }

    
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