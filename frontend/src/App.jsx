import { Routes, Route, Navigate } from "react-router-dom";
import CustomerSignup from "./pages/Auth/customer-signup/customer-signup";
import Workersignup from "./pages/Auth/worker-signup/worker-signup";
import CompanySignup from "./pages/Auth/company-signup";
import NotFound from "./pages/NotFound/NotFound";
import LandingPage from "./Home/LandingPage";
import Welcome from "./AuthPage/Welcome";
import AuthRoute from "./components/auth/AuthRoute"
import Login from "./pages/Auth/Login/Login";
import Booking from "./pages/Booking/Booking";
import CustomerDashboard from "./pages/Dashboards/customerDashboard/CustomerDashboard";
import CompanyDashboard from "./pages/Dashboards/companyDashboard/CompanyDashboard";
import AdminLayout from "./pages/Admin/AdminLayout";
import AdminOverview from "./pages/Admin/AdminOverview";
import AdminUsers from "./pages/Admin/AdminUsers";
import AdminWorkers from "./pages/Admin/AdminWorkers";
import AdminCustomers from "./pages/Admin/AdminCustomers";
import AdminCompanies from "./pages/Admin/AdminCompanies";
import AdminBookings from "./pages/Admin/AdminBookings";
import AdminVerification from "./pages/Admin/AdminVerification";
import AdminReports from "./pages/Admin/AdminReports";
import AdminPlatform from "./pages/Admin/AdminPlatform";
import WorkerDashboard from "./pages/Dashboards/workerDashboard/WorkerDashboard";
import Forgotpassword from "./pages/Auth/Login/Forgotpassword";
import Resetpassword from  "./pages/Auth/Login/Resetpassword";
import WorkerProfilePage from "./pages/Dashboards/customerDashboard/ViewProfile/WorkerProfilePage";
import EmailVerification from "./pages/Auth/EmailVerification/EmailVerification";
import TermsOfService from "./components/common/TermsOfService";
import PrivacyPolicy from "./components/common/PrivacyPolicy";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage/>} />
      <Route path="/AuthPage/Welcome" element={<Welcome/>} />
      <Route
        path="/customer/workers/:workerId"
        element={<WorkerProfilePage />}
      />
      <Route path="/CustomerDashboard" element={<AuthRoute triedRole="customer"> < CustomerDashboard /> </ AuthRoute >} />
      <Route path="/CompanyDashboard" element={< AuthRoute triedRole="company"> <  CompanyDashboard /> </ AuthRoute >} />
      <Route path="/reset-password" element={< Resetpassword />} />
      <Route path="/AuthPage/forgotpassword" element={ < Forgotpassword />} />
      <Route path="/AuthPage/login" element={ <AuthRoute> <Login/> </AuthRoute> } />
      <Route path="/signup/customer" element={<AuthRoute>    <CustomerSignup /></AuthRoute>}/>      
      <Route path="/signup/worker/" element={<AuthRoute> <Workersignup /> </AuthRoute>} />
      <Route path="/signup/company/" element={<AuthRoute> <CompanySignup /> </AuthRoute>} />
      <Route path="/email-verification" element={<AuthRoute> <EmailVerification /> </AuthRoute>} />
      <Route path="/terms-of-service" element={<TermsOfService />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/admin" element={<AuthRoute triedRole="admin"> <AdminLayout /> </AuthRoute>}>
        <Route index element={<AdminOverview />} />
        <Route path="overview" element={<AdminOverview />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="workers" element={<AdminWorkers />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="companies" element={<AdminCompanies />} />
        <Route path="bookings" element={<AdminBookings />} />
        <Route path="verification" element={<AdminVerification />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="platform" element={<AdminPlatform />} />
      </Route>
      <Route path="booking" element={<AuthRoute triedRole="customer"> < Booking /> </ AuthRoute >} />
      <Route path="workerdashboard" element={<AuthRoute triedRole="worker"> <WorkerDashboard/> </AuthRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

