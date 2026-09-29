import { Routes, Route, Navigate } from "react-router-dom";
import CustomerSignup from "./pages/Auth/customer-signup/customer-signup";
import Workersignup from "./pages/Auth/worker-signup/worker-signup";
import S1PersonalInfo from "./pages/Auth/worker-signup/step1-personal-information";
import S2Profession from "./pages/Auth/worker-signup/step2-profession";
import S3Skills from "./pages/Auth/worker-signup/step3-skills";
import CompanySignup from "./pages/Auth/company-signup";
import NotFound from "./pages/NotFound/NotFound";
import LandingPage from "./Home/LandingPage";
import Welcome from "./AuthPage/Welcome";
import AuthRoute from "./components/auth/AuthRoute"

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage/>} />
      <Route path="/AuthPage/Welcome" element={<Welcome/>} />
      <Route path="/signup/customer" element={<AuthRoute>    <CustomerSignup /></AuthRoute>}/>
      <Route path="/signup/worker/" element={<Workersignup />} />
      <Route path="/step1-personal-information" element={<S1PersonalInfo />} />
      <Route path="/step2-profession" element={<S2Profession />} />
      <Route path="/step3-skills" element={<S3Skills />} />
      <Route path="/signup/company/" element={<CompanySignup />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

