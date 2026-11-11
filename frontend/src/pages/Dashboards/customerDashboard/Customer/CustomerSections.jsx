import { useState, useEffect } from "react";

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

import useCustomerDashboard from "../hooks/useCustomerDashboard";
import useCustomerBookings from "../hooks/useCustomerBookings";
import useCustomerFavorites from "../hooks/useCustomerFavorites";
import useCustomerProfile from "../hooks/useCustomerProfile";
import workerService from "../services/workerService";
import reviewService from "../services/reviewService";
import paymentService from "../services/paymentService";
import customerService from "../services/customerService";
import {worker, bookings , demoBookings , favoritesWorkers, reviews, spendingData, feedbackData, customerProfile} from "../data/mockData"





function DashboardSection({ navigate, onOpenWorker, onOpenBooking, cityName }) {
  const { workers, bookings: bList, demoBookings: dBList } = useCustomerDashboard(
    worker,
    bookings,
    demoBookings
  );

  return (
    <DashboardPage
      navigate={navigate}
      onOpenWorker={onOpenWorker}
      workers={workers}
      onOpenBooking={onOpenBooking}
      demoBookings={dBList}
      bookings={bList}
      cityName={cityName}
    />
  );
}

function MapSection({ onOpenWorker, userLocation, cityName }) {
  const [workersList, setWorkersList] = useState(worker);

  useEffect(() => {
    let isMounted = true;
    async function fetchWorkers() {
      try {
        const res = await workerService.getAllWorkers();
        if (isMounted && res) {
          setWorkersList(Array.isArray(res) ? res : res.workers || worker);
        }
      } catch (err) {
        console.warn("Backend workers API not available, using fallback:", err.message);
      }
    }
    fetchWorkers();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <MapPage
      onOpenWorker={onOpenWorker}
      workers={workersList}
      userLocation={userLocation}
      cityName={cityName}
    />
  );
}

function BookingsSection({ navigate }) {
  const { worker: workersList, demoBookings: dBList } = useCustomerBookings(
    worker,
    demoBookings
  );

  return (
    <Customerbookings
      navigate={navigate}
      worker={workersList}
      demoBookings={dBList}
    />
  );
}

function FavoritesSection({ onOpenWorker }) {
  const { favoritesWorkers: favData } = useCustomerFavorites(favoritesWorkers);

  return (
    <FavoritesWorkers
      onOpenWorker={onOpenWorker}
      favoritesWorkers={favData}
    />
  );
}

function ReviewsSection({ onOpenWorker }) {
  const [reviewsList, setReviewsList] = useState(reviews);
  const [workersList, setWorkersList] = useState(worker);

  useEffect(() => {
    let isMounted = true;
    async function fetchReviews() {
      try {
        const res = await reviewService.getMyReviews();
        if (isMounted && res) {
          setReviewsList(Array.isArray(res) ? res : res.reviews || reviews);
          if (res.workers) setWorkersList(res.workers);
        }
      } catch (err) {
        console.warn("Backend reviews API not available, using fallback:", err.message);
      }
    }
    fetchReviews();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <ReviewsPage
      onOpenWorker={onOpenWorker}
      worker={workersList}
      reviews={reviewsList}
    />
  );
}

function SpendingSection({ onOpenBooking }) {
  const [spending, setSpending] = useState(spendingData);

  useEffect(() => {
    let isMounted = true;
    async function fetchSpending() {
      try {
        const res = await paymentService.getSpendingData();
        if (isMounted && res) {
          setSpending(res);
        }
      } catch (err) {
        console.warn("Backend spending API not available, using fallback:", err.message);
      }
    }
    fetchSpending();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <SpendingPage
      onOpenBooking={onOpenBooking}
      spendingData={spending}
    />
  );
}

function FeedbackSection({ navigate }) {
  const [feedback, setFeedback] = useState(feedbackData);

  useEffect(() => {
    let isMounted = true;
    async function fetchFeedback() {
      try {
        const res = await customerService.getFeedback();
        if (isMounted && res) {
          setFeedback(res);
        }
      } catch (err) {
        console.warn("Backend feedback API not available, using fallback:", err.message);
      }
    }
    fetchFeedback();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <Workerfeedback
      navigate={navigate}
      feedbackData={feedback}
    />
  );
}

function ProfileSection({ startEditing, onEditingHandled, navigate }) {
  const { customerProfile: prof } = useCustomerProfile(customerProfile);

  return (
    <ProfilePage
      startEditing={startEditing}
      onEditingHandled={onEditingHandled}
      navigate={navigate}
      customerProfile={prof}
    />
  );
}

export default function CustomerSections({
  page,
  navigate,
  onOpenWorker,
  editProfileRequest,
  editProfileRequested,
  userLocation,
  cityName,
  onEditingHandled,
  notifications,
  notificationsLoading,
  markAsRead,
  markAllAsRead,
}) {
  const [bookingDetail, setBookingDetail] = useState(null);

  const handleSpandingBooking = (bookingId) => {
    const selectedBooking = demoBookings.find(
      (booking) => String(booking.id) === String(bookingId)
    );

    if (selectedBooking) {
      setBookingDetail(selectedBooking);
    } else {
      console.error("Booking not found:", bookingId);
    }
  };

  const isEditing = editProfileRequested ?? editProfileRequest;

  const renderSection = () => {
    switch (page) {
      case "dashboard":
        return (
          <DashboardSection
            navigate={navigate}
            onOpenWorker={onOpenWorker}
            onOpenBooking={setBookingDetail}
            cityName={cityName}
          />
        );
      case "map":
        return (
          <MapSection
            onOpenWorker={onOpenWorker}
            userLocation={userLocation}
            cityName={cityName}
          />
        );
      case "bookings":
        return <BookingsSection navigate={navigate} />;
      case "favorites":
        return <FavoritesSection onOpenWorker={onOpenWorker} />;
      case "reviews":
        return <ReviewsSection onOpenWorker={onOpenWorker} />;
      case "spending":
        return <SpendingSection onOpenBooking={handleSpandingBooking} />;
      case "feedback":
        return <FeedbackSection navigate={navigate} />;
      case "notifications":
        return (
          <NotificationsPage
            navigate={navigate}
            notifications={notifications}
            notificationsLoading={notificationsLoading}
            markAsRead={markAsRead}
            markAllAsRead={markAllAsRead}
          />
        );
      case "profile":
        return (
          <ProfileSection
            startEditing={isEditing}
            onEditingHandled={onEditingHandled}
            navigate={navigate}
          />
        );
      case "support":
        return <SupportPage demoBookings={demoBookings} />;
      default:
        return (
          // <DashboardSection
          //   navigate={navigate}
          //   onOpenWorker={onOpenWorker}
          //   onOpenBooking={setBookingDetail}
          //   cityName={cityName}
          // />
          <></>
        );
    }
  };

  return (
    <>
      {renderSection()}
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