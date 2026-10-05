import { Routes, Route, Navigate } from "react-router-dom";
import CustomerSignup from "./pages/Auth/customer-signup/customer-signup";
import Workersignup from "./pages/Auth/worker-signup/worker-signup";
import CompanySignup from "./pages/Auth/company-signup";
import NotFound from "./pages/NotFound/NotFound";
import LandingPage from "./Home/LandingPage";
import Welcome from "./AuthPage/Welcome";
import AuthRoute from "./components/auth/AuthRoute"
import CompanyAuthRoute from "./components/auth/CompanyAuthRoute"
import Login from "./pages/Auth/Login/Login";
import CustomerDashboard from "./pages/Dashboards/customerDashboard/CustomerDashboard";
import Forgotpassword from "./pages/Auth/Login/Forgotpassword";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage/>} />
      <Route path="/AuthPage/Welcome" element={<Welcome/>} />
      <Route path="/AuthPage/login/CustomerDashboard" element={< CustomerDashboard />} />
      <Route path="/AuthPage/forgotpassword" element={ < Forgotpassword />} />
      <Route path="/AuthPage/login" element={<Login/>} />
      <Route path="/signup/customer" element={<AuthRoute>    <CustomerSignup /></AuthRoute>}/>      
      <Route path="/signup/worker/" element={<Workersignup />} />
      <Route path="/signup/company/" element={<CompanyAuthRoute> <CompanySignup /> </CompanyAuthRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

