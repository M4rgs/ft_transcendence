import { useState } from "react";

import DashboardPage from "./DashboardPage";
import BookingDetail from "./BookingDetail"
import MapPage from "./MapPage";
import Customerbookings  from "../Bookings/CustomerBookings";
import FavoritesWorkers from "../FavoritesWorker/FavoritesWorkers";
import ReviewsPage from "../Reviews/ReviewsPage";
import SpendingPage from "../Spending/SpendingPage";
import Workerfeedback from "../Feedback/Workerfeedback";
import NotificationsPage from "../Notifications/NotificationsPage";
import ProfilePage from "../profile/ProfilePage";
import SupportPage from "../Support/SupportPage";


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
    EmergencyService: 350,
    Calloutestimate: 250,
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
    EmergencyService: 350,
    Calloutestimate: 250,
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
    EmergencyService: 350,
    Calloutestimate: 250,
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
    EmergencyService: 350,
    Calloutestimate: 250,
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
    EmergencyService: 350,
    Calloutestimate: 250,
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
    EmergencyService: 350,
    Calloutestimate: 250,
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
    EmergencyService: 350,
    Calloutestimate: 250,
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
    EmergencyService: 350,
    Calloutestimate: 250,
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
    EmergencyService: 350,
    Calloutestimate: 250,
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
        start: "2026-10-29T10:00",
        end: "2026-10-29T18:00",
      },
      {
        id: 1,
        start: "2026-10-30T09:00",
        end: "2026-10-30T13:00",
      },
      {
        id: 2,
        start: "2026-10-31T09:00",
        end: "2026-10-31T13:00",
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
    EmergencyService: 350,
    Calloutestimate: 250,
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
    EmergencyService: 350,
    Calloutestimate: 250,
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
    EmergencyService: 350,
    Calloutestimate: 250,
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


export const favoritesWorkers = {
  favorites: [
    {
      favoriteId: "fav-001",
      customerId: "customer-001",
      workerId: worker[0].id,
      createdAt: "2026-10-28T14:30:00",
      worker: worker[0],
    },
    {
      favoriteId: "fav-002",
      customerId: "customer-002",
      workerId: worker[1].id,
      createdAt: "2026-10-27T10:15:00",
      worker: worker[1],
    },
    {
      favoriteId: "fav-001",
      customerId: "customer-003",
      workerId: worker[2].id,
      createdAt: "2026-10-28T14:30:00",
      worker: worker[2],
    },
    {
      favoriteId: "fav-002",
      customerId: "customer-004",
      workerId: worker[3].id,
      createdAt: "2026-10-27T10:15:00",
      worker: worker[3],
    },
    {
      favoriteId: "fav-001",
      customerId: "customer-005",
      workerId: worker[6].id,
      createdAt: "2026-10-28T14:30:00",
      worker: worker[6],
    },
    {
      favoriteId: "fav-002",
      customerId: "customer-006",
      workerId: worker[5].id,
      createdAt: "2026-10-27T10:15:00",
      worker: worker[5],
    },
  ],
  totalFavorites: 6,
};


const reviews = [
    {
      worker: worker[0],
      booking: "BK-2391",
      date: "13 May 2026",
      rating: 5,
      text: "Ahmed was punctual, explained the repair clearly, and left the work area clean.",
      date: "2026-11-20",
    },
    {
      worker: worker[1],
      booking: "BK-2404",
      date: "10 May 2026",
      rating: 5,
      text: "Beautiful finish and careful preparation. I would happily book Omar again.",
      date: "2026-09-22",
    },
    {
      worker: worker[4],
      booking: "BK-2318",
      date: "18 Apr 2026",
      rating: 4,
      text: "Solid cabinet work and good communication throughout the installation.",
      date: "2026-09-21",
    },
  ];


export const spendingData = {

  summary: {
    totalSpent: 8450,
    paidBookings: 23,
    averageCompletedJob: 367.39,
    spendingThisMonth: 1250,
    currency: "DH",
  },

  spendingOverTime: [
    { month: "Jan", spent: 900, bookings: 3, average: 300 },
    { month: "Feb", spent: 1100, bookings: 3, average: 366.67 },
    { month: "Mar", spent: 1400, bookings: 4, average: 350 },
    { month: "Apr", spent: 1800, bookings: 5, average: 360 },
    { month: "May", spent: 1250, bookings: 3, average: 416.67 },
    { month: "Jun", spent: 2000, bookings: 5, average: 400 },
  ],

  spendingByProfession: [
    { name: "Plumber", value: 2800, color: "#0f766e" },
    { name: "Electrician", value: 2450, color: "#3b82f6" },
    { name: "Painter", value: 1800, color: "#f59e0b" },
    { name: "Carpenter", value: 900, color: "#8b5cf6" },
    { name: "Cleaner", value: 500, color: "#ec4899" },
  ],

  transactions: [
    {
      id: "TXN-1001",
      bookingId: 101,
      worker: {
        id: 2,
        name: "Youssef El Amrani",
        profession: "Plumber",
      },
      service: "Pipe repair",
      bookingDate: "2026-05-03",
      paymentDate: "2026-05-03",
      amount: 300,
      paymentMethod: "Card",
      paymentStatus: "paid",
    },
    {
      id: "TXN-1002",
      bookingId: 102,
      worker: {
        id: 3,
        name: "Salma Idrissi",
        profession: "Painter",
      },
      service: "Bedroom repainting",
      bookingDate: "2026-05-08",
      paymentDate: "2026-05-09",
      amount: 520,
      paymentMethod: "Cash",
      paymentStatus: "paid",
    },
    {
      id: "TXN-1003",
      bookingId: 101,
      worker: {
        id: 4,
        name: "Hamza Rami",
        profession: "Plumber",
      },
      service: "Bathroom repair",
      bookingDate: "2026-05-15",
      paymentDate: "2026-05-15",
      amount: 430,
      paymentMethod: "Card",
      paymentStatus: "paid",
    },
    {
      id: "TXN-1004",
      bookingId: 102,
      worker: {
        id: 8,
        name: "Amine Tazi",
        profession: "Electrician",
      },
      service: "Lighting installation",
      bookingDate: "2026-05-20",
      paymentDate: null,
      amount: 350,
      paymentMethod: null,
      paymentStatus: "pending",
    },
  ],

  totalTransactions: 23,
};



export const feedbackData = {

  stats: {
    averageFeedback: 4.8, // calculte in the backend. 
    feedbackReceived: 18,
    jobsCompleted: 23,
    totalBookings: 24,
    bookingCompletion: 96,
  },

  entries: [ 

    {
      id: 1,
      worker: worker[0],
      booking: "BK-2391",
      service: "Electrical installation",
      date: "2026-05-12",
      rating: 5,
      text: "Youssef provided clear instructions and was available when I arrived.",
    },
    {
      id: 2,
      worker: worker[1],
      booking: "BK-2404",
      service: "Bedroom repainting",
      date: "2026-05-09",
      rating: 5,
      text: "Good communication. The customer was responsive and confirmed the service details in advance.",
    },
    {
      id: 3,
      worker: worker[2],
      booking: "BK-2372",
      service: "Pipe repair",
      date: "2026-04-22",
      rating: 4,
      text: "Easy access to the service location and prompt confirmation after the repair.",
    },
]
}



export const customerProfile = {
  id: "customer-001",

  personalInfo: {
    firstName: "Youssef",
    lastName: "Hajji",
    email: "youssef@example.com",
    phone: "+212 6 12 34 56 78",
    photo: "https://www.gravatar.com/avatar/2c7d99fe281ecd3bcd65ab915bac6dd5?s=250",
    preferredLanguage: "English",
    verified: true,
    memberSince: "2026-01-15",
  },

  addresses: [
    {
      id: "address-001",
      label: "Home",
      city: "Casablanca",
      neighborhood: "Maarif",
      street: "Rue Ibnou Nafis",
      isDefault: true,
    },
    {
      id: "address-002",
      label: "Work",
      city: "Casablanca",
      neighborhood: "Casablanca Finance City",
      street: "Boulevard des Almohades",
      isDefault: false,
    },
  ],

  preferences: {
    emailNotifications: true,
    bookingReminders: true,
    messageNotifications: true,
    promotionalNotifications: false,
    preferredContactMethod: "WhatsApp & in-app messages",
  },

  stats: {
    totalBookings: 28,
    completedBookings: 23,
    cancelledBookings: 3,
    totalSpending: 8450,
    favorites: 6,
    reviews: 18,
    currency: "DH",
  },

  profileCompletion: 92,
};



export default function CustomerSections({page, navigate, onOpenWorker, editProfileRequest, userLocation, cityName,  onEditingHandled, notifications, notificationsLoading , markAsRead, markAllAsRead }){

    const [bookingDetail, setBookingDetail] = useState(null);

    const  handleSpandingBooking = (bookingId) => {

        const selectedBooking = demoBookings.find(
          (booking) => String(booking.id) === String(bookingId)
        );

        if (selectedBooking) {
          setBookingDetail(selectedBooking);
        } else {
          console.error("Booking not found:", bookingId); // change this to other logic
        }
    }

    const content = {
      
        dashboard: <DashboardPage navigate={navigate} onOpenWorker={onOpenWorker} workers={worker} onOpenBooking={setBookingDetail} demoBookings={demoBookings} bookings={bookings} cityName={cityName} />,
        map: <MapPage onOpenWorker={onOpenWorker} workers={worker} userLocation={userLocation} cityName={cityName} />,
        bookings: <Customerbookings navigate={navigate} worker={worker} demoBookings={demoBookings}/>,
        favorites: <FavoritesWorkers onOpenWorker={onOpenWorker}  favoritesWorkers={favoritesWorkers} />,
        reviews : <ReviewsPage onOpenWorker={onOpenWorker} worker={worker} reviews={reviews} />,
        spending: <SpendingPage onOpenBooking={handleSpandingBooking}  spendingData={spendingData} />,
        feedback: <Workerfeedback navigate={navigate}  feedbackData={feedbackData} />,
        notifications: <NotificationsPage navigate={navigate} notifications={notifications} notificationsLoading={notificationsLoading} markAsRead={markAsRead} markAllAsRead={markAllAsRead} />,
        profile : <ProfilePage startEditing={editProfileRequest} onEditingHandled={onEditingHandled} navigate={navigate} customerProfile={customerProfile} />,
        support: <SupportPage  demoBookings={demoBookings} />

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