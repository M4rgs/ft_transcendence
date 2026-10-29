import { Routes, Route, Navigate } from "react-router-dom";
import CustomerSignup from "./pages/Auth/customer-signup/customer-signup";
import Workersignup from "./pages/Auth/worker-signup/worker-signup";
import CompanySignup from "./pages/Auth/company-signup";
import NotFound from "./pages/NotFound/NotFound";
import LandingPage from "./Home/LandingPage";
import Welcome from "./AuthPage/Welcome";
import AuthRoute from "./components/auth/AuthRoute"
import Login from "./pages/Auth/Login/Login";
import CustomerDashboard from "./pages/Dashboards/customerDashboard/CustomerDashboard";
import WorkerDashboard from "./pages/Dashboards/workerDashboard/WorkerDashboard";
import Forgotpassword from "./pages/Auth/Login/Forgotpassword";
import Resetpassword from  "./pages/Auth/Login/Resetpassword";
import WorkerProfilePage from "./pages/Dashboards/customerDashboard/ViewProfile/WorkerProfilePage"

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage/>} />
      <Route path="/AuthPage/Welcome" element={<Welcome/>} />
      <Route
        path="/customer/workers/:workerId"
        element={<WorkerProfilePage />}
      />
      <Route path="/AuthPage/login/CustomerDashboard" element={< CustomerDashboard />} />
      <Route path="/reset-password" element={< Resetpassword />} />
      <Route path="/AuthPage/forgotpassword" element={ < Forgotpassword />} />
      <Route path="/AuthPage/login" element={ <AuthRoute> <Login/> </AuthRoute> } />
      <Route path="/signup/customer" element={<AuthRoute>    <CustomerSignup /></AuthRoute>}/>      
      <Route path="/signup/worker/" element={<AuthRoute> <Workersignup /> </AuthRoute>} />
      <Route path="/signup/company/" element={<AuthRoute> <CompanySignup /> </AuthRoute>} />
      <Route path="worker-dashboard" element={<AuthRoute triedRole="worker"> <WorkerDashboard/> </AuthRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

