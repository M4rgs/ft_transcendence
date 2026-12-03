import { useState, useEffect } from "react";
import { AlertCircle } from "lucide-react";

import DashboardPage from "./DashboardPage";
import BookingDetail from "./BookingDetail"
import MapPage from "./MapPage";
import Customerbookings  from "../Bookings/CustomerBookings";
import FavoritesWorkers from "../FavoritesWorker/FavoritesWorkers";
import ReviewsPage from "../Reviews/ReviewsPage";
import SpendingPage from "../Spending/SpendingPage";
import Workerfeedback from "../Feedback/Workerfeedback";
import ProfilePage from "../profile/ProfilePage";
import ProfileSkeleton from "../../../../components/common/ProfileSkeleton";
import { ChatPanel } from "../../../../components/chat/ChatPanel";

import useCustomerDashboard from "../hooks/useCustomerDashboard";
import useCustomerBookings from "../hooks/useCustomerBookings";
import useCustomerFavorites from "../hooks/useCustomerFavorites";
import workerService from "../services/workerService";
import reviewService from "../services/reviewService";






function DashboardSection({
  navigate,
  onOpenWorker,
  onOpenBooking,
  profile,
  userLocation,
  bookingUpdates,
}) {
  const { customerProfile } = profile;
  const addresses = customerProfile?.addresses ?? [];
  const customerCity = addresses.find((address) => address.isDefault)?.city?.trim()
    || addresses.find((address) => address.city?.trim())?.city.trim();
  const {
    workers,
    recommendationsStatus,
    bookings,
    dashboardData,
    loading,
    error,
  } = useCustomerDashboard(customerCity, userLocation, bookingUpdates);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
          <p className="text-sm text-gray-500">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error && !dashboardData) {
    return (
      <div className="flex min-h-[400px] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
            <span className="text-2xl">!</span>
          </div>

          <h2 className="text-lg font-semibold text-gray-900">
            Unable to load dashboard
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            We couldn't retrieve your dashboard data.
            Please check your connection and try again.
          </p>

          <button
            onClick={() => window.location.reload()}
            className="mt-6 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <DashboardPage
      navigate={navigate}
      onOpenWorker={onOpenWorker}
      workers={workers}
      customerCity={customerCity}
      recommendationsStatus={profile.loading && !customerProfile ? "loading" : recommendationsStatus}
      onOpenBooking={onOpenBooking}
      bookings={bookings}
      dashboardData={dashboardData && {
        ...dashboardData,
        upcomingBooking: bookingUpdates[dashboardData.upcomingBooking?.id]?.status === "CANCELLED"
          ? null
          : dashboardData.upcomingBooking,
        recentBookings: bookings.map((booking) => ({ ...booking, ...bookingUpdates[booking.id] })),
      }}
      customerProfile={customerProfile}
    />
  );
}


function MapSection({ onOpenWorker, userLocation }) {
  const [workersList, setWorkersList] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchWorkers = async (pageToLoad, append = false) => {
    setLoading(true);

    try {
      const res = await workerService.getWorkersPage({
        page: pageToLoad,
        size: 50,
        status: "VERIFIED",
      });

      if (res && res.workers && res.workers.length > 0) {
        setWorkersList((prev) => (append ? [...prev, ...res.workers] : res.workers));
        setHasMore(res.hasMore);
        setPage(res.page);
      } else if (!append) {
        setWorkersList([]);
        setHasMore(false);
        setPage(0);
      }
    } catch (err) {
      console.warn("Backend workers API not available:", err.message);
      if (!append) {
        setWorkersList([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkers(0, false);
  }, []);

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      fetchWorkers(page + 1, true);
    }
  };

  return (
    <MapPage
      onOpenWorker={onOpenWorker}
      workers={workersList}
      userLocation={userLocation}
      onLoadMore={handleLoadMore}
      hasMore={hasMore}
      loadingMore={loading}
    />
  );
}

function BookingsSection({ onOpenBooking, bookingUpdates }) {

  const {
    worker: workersList, 
    demoBookings: dBList,
    loading,
    error, 
    } = useCustomerBookings();

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-teal-600" />
          <p className="text-sm text-gray-500">Loading favorites...</p>
        </div>
      </div>
    );
  }

  if (error) {
    
      return (
        <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-red-100 bg-white px-6 py-12">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50">
            <AlertCircle className="h-8 w-8 text-red-500" />
          </div>

          <h3 className="text-lg font-semibold text-gray-800">
            Unable to load bookings
          </h3>

          <p className="mt-2 max-w-sm text-center text-sm leading-6 text-gray-500">
            Something went wrong while retrieving your bookings.
            Please check your connection and try again.
          </p>
      </div>
    )
  }

  return (
    <Customerbookings
      onOpenBooking={onOpenBooking}
      worker={workersList}
      demoBookings={dBList.map((booking) => ({ ...booking, ...bookingUpdates[booking.id] }))}
    />
  );
}

function FavoritesSection({ onOpenWorker }) {
  const { favoritesWorkers: favData,
    loading,
    error } = useCustomerFavorites();

    if (loading) {
      return (
        <div className="flex min-h-[300px] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-teal-600" />
            <p className="text-sm text-gray-500">Loading favorites...</p>
          </div>
        </div>
      );
    }
  return (
    <FavoritesWorkers
      onOpenWorker={onOpenWorker}
      favoritesWorkers={favData}
    />
  );
}

function ReviewsSection({ onOpenWorker }) {
  const [reviewsList, setReviewsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    reviewService.getMyReviews()
      .then((reviews) => {
        if (active) setReviewsList(reviews);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  return <ReviewsPage onOpenWorker={onOpenWorker} reviews={reviewsList} loading={loading} error={error} />;
}


function SpendingSection({ onOpenBooking, bookingUpdates }) {
  const { demoBookings: bookings, loading, error } = useCustomerBookings();

  return (
    <SpendingPage
      onOpenBooking={onOpenBooking}
      bookings={bookings.map((booking) => ({ ...booking, ...bookingUpdates[booking.id] }))}
      loading={loading}
      error={error}
    />
  );
}

function FeedbackSection({ onOpenBooking }) {
  const { demoBookings: bookings, loading, error } = useCustomerBookings();

  return <Workerfeedback bookings={bookings} loading={loading} error={error} onOpenBooking={onOpenBooking} />;
}

function ProfileSection({ startEditing, onEditingHandled, navigate, profile }) {
  const { customerProfile: prof, loading, error, refetch, setCustomerProfile } = profile;

  if (!prof && (loading || !error)) {
    return <ProfileSkeleton />;
  }

  if (error && !prof) {
    return (
      <div className="rounded-2xl border border-red-100 bg-white p-8 text-center space-y-3">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertCircle size={24} />
        </div>
        <h3 className="text-base font-bold text-slate-800">Unable to load profile data</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          We could not reach the customer backend. Please check your session or try again.
        </p>
        <button
          onClick={refetch}
          className="mt-2 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800 transition shadow-sm"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <ProfilePage
      key={prof?.id || "profile"}
      startEditing={startEditing}
      onEditingHandled={onEditingHandled}
      navigate={navigate}
      customerProfile={prof}
      onProfileUpdated={setCustomerProfile}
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
  onEditingHandled,
  profile,
  initialChatRecipientId,
}) {
  const [bookingDetail, setBookingDetail] = useState(null);
  const [bookingUpdates, setBookingUpdates] = useState({});

  const openBooking = (booking, startReview = false) => {
    setBookingDetail({ booking, startReview, reviewable: true });
  };

  const updateBooking = (bookingId, changes) => {
    setBookingUpdates((current) => ({
      ...current,
      [bookingId]: { ...current[bookingId], ...changes },
    }));
  };

  const onBookingCancelled = (bookingId, cancellationReason) => {
    updateBooking(bookingId, { status: "CANCELLED", cancellationReason });
  };

  const isEditing = editProfileRequested ?? editProfileRequest;

  const renderSection = () => {
    switch (page) {

      case "dashboard":
        return (
          <DashboardSection
            navigate={navigate}
            onOpenWorker={onOpenWorker}
            onOpenBooking={openBooking}
            bookingUpdates={bookingUpdates}
            profile={profile}
            userLocation={userLocation}
          />
        );
      case "map":
        return (
          <MapSection
            onOpenWorker={onOpenWorker}
            userLocation={userLocation}
          />
        );
      case "bookings":
        return <BookingsSection onOpenBooking={openBooking} bookingUpdates={bookingUpdates} />;
      case "messages":
        return (
          <ChatPanel
            participantLabel="User"
            theme="customer"
            initialRecipientId={initialChatRecipientId}
          />
        );
      case "favorites":
        return <FavoritesSection onOpenWorker={onOpenWorker} />;
      case "reviews":
        return <ReviewsSection onOpenWorker={onOpenWorker} />;
      case "spending":
        return <SpendingSection onOpenBooking={openBooking} bookingUpdates={bookingUpdates} />;
      case "feedback":
        return <FeedbackSection onOpenBooking={openBooking} />;
      case "profile":
        return (
          <ProfileSection
            startEditing={isEditing}
            onEditingHandled={onEditingHandled}
            navigate={navigate}
            profile={profile}
          />
        );
      default:
        return (
           <DashboardSection
             navigate={navigate}
             onOpenWorker={onOpenWorker}
             onOpenBooking={openBooking}
             bookingUpdates={bookingUpdates}
             profile={profile}
             userLocation={userLocation}
           />
        );
    }
  };

  return (
    <>
      {renderSection()}
      {bookingDetail && (
        <BookingDetail
          key={bookingDetail.booking.id}
          booking={{ ...bookingDetail.booking, ...bookingUpdates[bookingDetail.booking.id] }}
          startReview={bookingDetail.startReview}
          onReviewSubmitted={bookingDetail.reviewable ? updateBooking : undefined}
          onBookingCancelled={bookingDetail.reviewable ? onBookingCancelled : undefined}
          onClose={() => setBookingDetail(null)}
          navigate={navigate}
        />
      )}
    </>
  );
}