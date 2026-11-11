# Guide & TODO List: Lazy API Fetching per Section in Customer Dashboard

**Prepared for:** Youssef (`yhajji`)  
**Project:** ft_transcendence (`MOQAF`)  
**Scope:** Customer Dashboard Frontend Architecture & Backend API Integration

---

## 🎯 Objective

You want to make API requests to the backend **ONLY when the user enters each customer section** (on-demand / lazy fetching per tab), while:
1. **NOT modifying existing UI child components** (`DashboardPage`, `CustomerBookings`, `MapPage`, `SpendingPage`, `ProfilePage`, etc.).
2. **Preserving existing props & data shapes** (passing props with the exact same names as the current mock data: `workers`, `demoBookings`, `bookings`, `favoritesWorkers`, `spendingData`, `customerProfile`, etc.).
3. **Preventing eager API calls on initial page load** so the backend isn't flooded with requests for all 10 sections at once.

---

## 🔍 Why the Current Problem Happens

In `frontend/src/pages/Dashboards/customerDashboard/Customer/CustomerSections.jsx`, the render method currently defines an object:

```javascript
const content = {
    dashboard: <DashboardPage ... />,
    map: <MapPage ... />,
    bookings: <Customerbookings ... />,
    favorites: <FavoritesWorkers ... />,
    ...
};
return <>{content[page]}</>;
```

### The 2 Major Issues With This:
1. **Eager Instantiation:** In React, declaring `<DashboardPage />`, `<MapPage />`, `<Customerbookings />` inside an object literal creates JSX element descriptors on **every single render** of `CustomerSections`.
2. **All-or-Nothing Fetching:** If API calls were placed in `CustomerDashboard.jsx` or at the top of `CustomerSections.jsx`, switching to the Customer Dashboard would immediately trigger requests for all sections (dashboard, map, bookings, favorites, reviews, spending, feedback, profile, notifications).

---

## 🏗️ The Recommended Architecture: Container / Wrapper Pattern

Instead of instantiating all children eagerly or fetching everything at the root, use **Section Containers** (or conditional rendering):

```
CustomerDashboard
   │
   └── CustomerSections (Renders ONLY the active section via switch/case)
         ├── page === 'dashboard' ──> <DashboardContainer />
         │                              ├── Fires fetch only on mount
         │                              ├── Maintains { data, loading, error }
         │                              ├── Fallback to mock data if backend not ready
         │                              └── Returns <DashboardPage workers={...} demoBookings={...} />
         │
         ├── page === 'bookings'  ──> <BookingsContainer />
         │                              ├── Fires fetch only on mount
         │                              └── Returns <Customerbookings worker={...} demoBookings={...} />
         │
         ├── page === 'spending'  ──> <SpendingContainer />
         │                              ├── Fires fetch only on mount
         │                              └── Returns <SpendingPage spendingData={...} />
         │
         └── page === 'profile'   ──> <ProfileContainer />
                                        ├── Fires fetch only on mount
                                        └── Returns <ProfilePage customerProfile={...} />
```

### Why this solves your exact problem:
- **Zero modification to child components:** `<Customerbookings />`, `<SpendingPage />`, `<ProfilePage />` still receive the exact same props (`demoBookings`, `spendingData`, `customerProfile`).
- **On-Demand (Lazy) Requests:** Because inactive sections are not mounted, their `useEffect` does NOT run. When the user clicks "My Bookings", only `<BookingsContainer />` mounts and fires its request.
- **Safety Fallback:** While the backend endpoints are still being developed in Spring Boot, the containers can fall back to the mock data, so your UI never breaks.

---

## 📋 Comprehensive TODO List for Youssef

### Phase 1: API Client & Endpoints Setup
- [ ] **Step 1.1: Verify Gateway Routes**
  - Check `backend/gateway/src/main/resources/application.properties` (or `.yml`). Notice the route predicate is `/api/customer/**` (singular).
  - Ensure endpoints in `frontend/src/pages/Dashboards/customerDashboard/Api/endpoints.js` match this prefix:
    ```javascript
    CUSTOMER: {
      DASHBOARD: "/api/customer/dashboard",
      PROFILE: "/api/customer/profile",
      ADDRESSES: "/api/customer/addresses",
      PREFERENCES: "/api/customer/preferences",
      FAVORITES: "/api/customer/favorites",
    }
    ```
- [ ] **Step 1.2: Check `apiClient.js`**
  - `frontend/src/pages/Dashboards/customerDashboard/Api/apiClient.js` already includes the Bearer token interceptor and base URL `/api`. Ensure credentials / cookies are sent if using HTTP-only cookies:
    ```javascript
    const apiClient = axios.create({
      baseURL: "", // or leave empty if using Vite proxy to Gateway
      withCredentials: true,
      headers: { "Content-Type": "application/json" }
    });
    ```

---

### Phase 2: Service Layer (`services/`)
Fill in the service files in `frontend/src/pages/Dashboards/customerDashboard/services/`:

- [ ] **Step 2.1: `customerService.js`**
  ```javascript
  import apiClient from "../Api/apiClient";
  import API_ENDPOINTS from "../Api/endpoints";

  export const customerService = {
    getDashboardData: async () => {
      const response = await apiClient.get(API_ENDPOINTS.CUSTOMER.DASHBOARD);
      return response.data;
    },
    getProfile: async () => {
      const response = await apiClient.get(API_ENDPOINTS.CUSTOMER.PROFILE);
      return response.data;
    },
    getFavorites: async () => {
      const response = await apiClient.get(API_ENDPOINTS.CUSTOMER.FAVORITES);
      return response.data;
    },
    getFeedback: async () => {
      const response = await apiClient.get("/api/customer/feedback");
      return response.data;
    }
  };
  ```

- [ ] **Step 2.2: `bookingService.js`**
  ```javascript
  import apiClient from "../Api/apiClient";
  import API_ENDPOINTS from "../Api/endpoints";

  export const bookingService = {
    getMyBookings: async () => {
      const response = await apiClient.get(API_ENDPOINTS.BOOKING.MY_BOOKINGS);
      return response.data;
    },
    getBookingById: async (id) => {
      const response = await apiClient.get(API_ENDPOINTS.BOOKING.BY_ID(id));
      return response.data;
    }
  };
  ```

- [ ] **Step 2.3: `paymentService.js` (Spending)**
  ```javascript
  import apiClient from "../Api/apiClient";
  import API_ENDPOINTS from "../Api/endpoints";

  export const paymentService = {
    getSpendingData: async () => {
      const response = await apiClient.get(API_ENDPOINTS.PAYMENT.BASE);
      return response.data;
    }
  };
  ```

- [ ] **Step 2.4: `reviewService.js`**
  ```javascript
  import apiClient from "../Api/apiClient";
  import API_ENDPOINTS from "../Api/endpoints";

  export const reviewService = {
    getMyReviews: async () => {
      const response = await apiClient.get(API_ENDPOINTS.REVIEW.MY_REVIEWS);
      return response.data;
    }
  };
  ```

- [ ] **Step 2.5: `workerService.js` (Map / Discovery)**
  ```javascript
  import apiClient from "../Api/apiClient";
  import API_ENDPOINTS from "../Api/endpoints";

  export const workerService = {
    getAllWorkers: async () => {
      const response = await apiClient.get(API_ENDPOINTS.WORKER.BASE);
      return response.data;
    }
  };
  ```

---

### Phase 3: Custom Hooks for Lazy Fetching (`hooks/`)
Implement each hook in `frontend/src/pages/Dashboards/customerDashboard/hooks/`.  
Each hook must:
1. Fetch data only when mounted.
2. Return `{ data, loading, error, refetch }`.
3. Provide fallback to mock data if the backend endpoint is not yet connected.

- [ ] **Step 3.1: `useCustomerDashboard.js`**
  ```javascript
  import { useState, useEffect } from "react";
  import { customerService } from "../services/customerService";

  export function useCustomerDashboard(fallbackWorkers, fallbackBookings, fallbackDemoBookings) {
    const [data, setData] = useState({
      workers: fallbackWorkers,
      bookings: fallbackBookings,
      demoBookings: fallbackDemoBookings
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      let isMounted = true;
      async function loadDashboard() {
        try {
          const res = await customerService.getDashboardData();
          if (isMounted && res) {
            setData({
              workers: res.workers || fallbackWorkers,
              bookings: res.bookings || fallbackBookings,
              demoBookings: res.demoBookings || fallbackDemoBookings
            });
          }
        } catch (err) {
          console.warn("Backend not ready, using mock dashboard data", err);
        } finally {
          if (isMounted) setLoading(false);
        }
      }
      loadDashboard();
      return () => { isMounted = false; };
    }, []);

    return { ...data, loading };
  }
  ```

- [ ] **Step 3.2: `useCustomerBookings.js`**
  ```javascript
  import { useState, useEffect } from "react";
  import { bookingService } from "../services/bookingService";

  export function useCustomerBookings(fallbackWorker, fallbackDemoBookings) {
    const [bookings, setBookings] = useState(fallbackDemoBookings);
    const [workers, setWorkers] = useState(fallbackWorker);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      let isMounted = true;
      async function loadBookings() {
        try {
          const res = await bookingService.getMyBookings();
          if (isMounted && res) {
            setBookings(res.bookings || res);
            if (res.workers) setWorkers(res.workers);
          }
        } catch (err) {
          console.warn("Using mock bookings fallback", err);
        } finally {
          if (isMounted) setLoading(false);
        }
      }
      loadBookings();
      return () => { isMounted = false; };
    }, []);

    return { demoBookings: bookings, worker: workers, loading };
  }
  ```

- [ ] **Step 3.3: `useCustomerFavorites.js`**
  ```javascript
  import { useState, useEffect } from "react";
  import { customerService } from "../services/customerService";

  export function useCustomerFavorites(fallbackFavorites) {
    const [favorites, setFavorites] = useState(fallbackFavorites);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      let isMounted = true;
      async function loadFavorites() {
        try {
          const res = await customerService.getFavorites();
          if (isMounted && res) setFavorites(res);
        } catch (err) {
          console.warn("Using mock favorites fallback", err);
        } finally {
          if (isMounted) setLoading(false);
        }
      }
      loadFavorites();
      return () => { isMounted = false; };
    }, []);

    return { favoritesWorkers: favorites, loading };
  }
  ```

- [ ] **Step 3.4: `useCustomerProfile.js`**
  ```javascript
  import { useState, useEffect } from "react";
  import { customerService } from "../services/customerService";

  export function useCustomerProfile(fallbackProfile) {
    const [profile, setProfile] = useState(fallbackProfile);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      let isMounted = true;
      async function loadProfile() {
        try {
          const res = await customerService.getProfile();
          if (isMounted && res) setProfile(res);
        } catch (err) {
          console.warn("Using mock profile fallback", err);
        } finally {
          if (isMounted) setLoading(false);
        }
      }
      loadProfile();
      return () => { isMounted = false; };
    }, []);

    return { customerProfile: profile, loading };
  }
  ```

---

### Phase 4: Refactoring `CustomerSections.jsx` With Conditional Rendering

- [ ] **Step 4.1: Create Section Wrappers or Use Switch Statement**
  In `frontend/src/pages/Dashboards/customerDashboard/Customer/CustomerSections.jsx`:

  Instead of:
  ```javascript
  // ❌ PREVENTS LAZY FETCHING: all components are instantiated immediately
  const content = {
    dashboard: <DashboardPage ... />,
    map: <MapPage ... />,
    bookings: <Customerbookings ... />,
    ...
  };
  return <>{content[page]}</>;
  ```

  Use inline container components or sub-components that use the hooks:

  ```jsx
  // ✅ ENABLES LAZY FETCHING: each container only mounts when active!

  function DashboardSection({ navigate, onOpenWorker, onOpenBooking, cityName }) {
    const { workers, bookings, demoBookings, loading } = useCustomerDashboard(
      worker,
      bookingsMock,
      demoBookingsMock
    );
    return (
      <DashboardPage
        navigate={navigate}
        onOpenWorker={onOpenWorker}
        workers={workers}
        onOpenBooking={onOpenBooking}
        demoBookings={demoBookings}
        bookings={bookings}
        cityName={cityName}
      />
    );
  }

  function BookingsSection({ navigate }) {
    const { worker: workersList, demoBookings, loading } = useCustomerBookings(
      worker,
      demoBookingsMock
    );
    return (
      <Customerbookings
        navigate={navigate}
        worker={workersList}
        demoBookings={demoBookings}
      />
    );
  }

  function FavoritesSection({ onOpenWorker }) {
    const { favoritesWorkers, loading } = useCustomerFavorites(favoritesWorkersMock);
    return (
      <FavoritesWorkers
        onOpenWorker={onOpenWorker}
        favoritesWorkers={favoritesWorkers}
      />
    );
  }

  function SpendingSection({ onOpenBooking }) {
    // Similar wrapper with spending hook or direct state
    return (
      <SpendingPage
        onOpenBooking={onOpenBooking}
        spendingData={spendingData}
      />
    );
  }

  function ProfileSection({ editProfileRequest, onEditingHandled, navigate }) {
    const { customerProfile, loading } = useCustomerProfile(customerProfileMock);
    return (
      <ProfilePage
        startEditing={editProfileRequest}
        onEditingHandled={onEditingHandled}
        navigate={navigate}
        customerProfile={customerProfile}
      />
    );
  }
  ```

- [ ] **Step 4.2: Replace Object Lookup with `switch (page)`**
  ```jsx
  export default function CustomerSections({
    page,
    navigate,
    onOpenWorker,
    editProfileRequest,
    userLocation,
    cityName,
    onEditingHandled,
    notifications,
    notificationsLoading,
    markAsRead,
    markAllAsRead,
  }) {
    const [bookingDetail, setBookingDetail] = useState(null);

    const handleSpendingBooking = (bookingId) => {
      const selectedBooking = demoBookings.find(
        (b) => String(b.id) === String(bookingId)
      );
      if (selectedBooking) setBookingDetail(selectedBooking);
    };

    const renderActiveSection = () => {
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
            <MapPage
              onOpenWorker={onOpenWorker}
              workers={worker}
              userLocation={userLocation}
              cityName={cityName}
            />
          );
        case "bookings":
          return <BookingsSection navigate={navigate} />;
        case "favorites":
          return <FavoritesSection onOpenWorker={onOpenWorker} />;
        case "reviews":
          return (
            <ReviewsPage
              onOpenWorker={onOpenWorker}
              worker={worker}
              reviews={reviews}
            />
          );
        case "spending":
          return (
            <SpendingPage
              onOpenBooking={handleSpendingBooking}
              spendingData={spendingData}
            />
          );
        case "feedback":
          return (
            <Workerfeedback
              navigate={navigate}
              feedbackData={feedbackData}
            />
          );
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
              editProfileRequest={editProfileRequest}
              onEditingHandled={onEditingHandled}
              navigate={navigate}
            />
          );
        case "support":
          return <SupportPage demoBookings={demoBookings} />;
        default:
          return (
            <DashboardSection
              navigate={navigate}
              onOpenWorker={onOpenWorker}
              onOpenBooking={setBookingDetail}
              cityName={cityName}
            />
          );
      }
    };

    return (
      <>
        {renderActiveSection()}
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
  ```

---

## 📊 Prop Mapping Reference Table

Keep this table handy to ensure your props match the exact mock data names expected by the child components:

| Section (`page`) | Container / Wrapper | Expected Child Component | Props Passed to Child (Exact Mock Names) | Mock Data Constant |
|---|---|---|---|---|
| `dashboard` | `DashboardSection` | `<DashboardPage />` | `workers`, `bookings`, `demoBookings`, `cityName`, `navigate`, `onOpenWorker`, `onOpenBooking` | `worker`, `bookings`, `demoBookings` |
| `map` | `MapSection` | `<MapPage />` | `workers`, `userLocation`, `cityName`, `onOpenWorker` | `worker` |
| `bookings` | `BookingsSection` | `<Customerbookings />` | `worker`, `demoBookings`, `navigate` | `worker`, `demoBookings` |
| `favorites` | `FavoritesSection` | `<FavoritesWorkers />` | `favoritesWorkers`, `onOpenWorker` | `favoritesWorkers` |
| `reviews` | `ReviewsSection` | `<ReviewsPage />` | `worker`, `reviews`, `onOpenWorker` | `worker`, `reviews` |
| `spending` | `SpendingSection` | `<SpendingPage />` | `spendingData`, `onOpenBooking` | `spendingData` |
| `feedback` | `FeedbackSection` | `<Workerfeedback />` | `feedbackData`, `navigate` | `feedbackData` |
| `notifications` | — | `<NotificationsPage />` | `notifications`, `notificationsLoading`, `markAsRead`, `markAllAsRead`, `navigate` | `notifications` |
| `profile` | `ProfileSection` | `<ProfilePage />` | `customerProfile`, `startEditing`, `onEditingHandled`, `navigate` | `customerProfile` |
| `support` | `SupportSection` | `<SupportPage />` | `demoBookings` | `demoBookings` |

---

## 🧪 How to Verify / Test

1. **Open DevTools Network Tab:**
   Open Chrome / Firefox DevTools -> **Network** tab -> filter by `Fetch/XHR`.
2. **Navigate to Customer Dashboard:**
   Visit `/CustomerDashboard`.
   - Observe that **only** the dashboard and notification requests are fired.
   - No requests for bookings, spending, or favorites should appear yet!
3. **Switch to Bookings Tab:**
   Click **"My Bookings"** in the sidebar.
   - Observe in the Network tab that the bookings endpoint is requested **now** for the first time.
4. **Switch to Profile Tab:**
   Click **"My Profile"**.
   - Observe that the profile request is triggered **only now**.
5. **No Broken UI:**
   Even if the backend returns a 404/500 (since the Spring Boot endpoint might still be in progress), your fallback mock data will keep the UI completely rendered and functional without crashing.
