import { Routes, Route, Navigate } from "react-router-dom";
import CustomerSignup from "./pages/Auth/customer-signup";
import Workersignup from "./pages/Auth/worker-signup";
import NotFound from "./pages/NotFound/NotFound";
export default function App() {
  return (
    <Routes>
      <Route path="/signup/customer/" element={<CustomerSignup />} />    
      <Route path="/signup/worker/" element={<Workersignup />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}