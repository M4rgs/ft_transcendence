import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";

const AuthRoute = ({ children, triedRole }) => {
    const [loading, setLoading] = useState(true);
    const [role, setRole] = useState(null);

    useEffect(() => {
        fetch("/api/auth/me", {
            credentials: "include"
        })
            .then(async res => {
                if (res.ok) {
                    const userRole = await res.text();
                    setRole(userRole);
                }

                setLoading(false);
            })
            .catch(() => {
                setRole(null);
                setLoading(false);
            });
    }, []);

    if (loading)
        return null;

    if (!triedRole) {

        if (role){
            if (role === "customer")
                return <Navigate to="/CustomerDashboard" replace />;
    
            if (role === "worker")
                return <Navigate to="/workerdashboard" replace />;
    
            if (role === "company")
                return <Navigate to="/CompanyDashboard" replace />;
            if (role === "admin")
                return <Navigate to="/admin" replace />;
        }

        return children;
    }

    if (!role)
        return <Navigate to="/AuthPage/Welcome" replace />;

    if (role !== triedRole.toLowerCase())
        return <Navigate to="/AuthPage/Welcome" replace />;

    return children;
};

export default AuthRoute;