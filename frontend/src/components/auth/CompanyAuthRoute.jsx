import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";

const CompanyAuthRoute = ({ children }) => {
    const [loading, setLoading] = useState(true);
    const [loggedIn, setLoggedIn] = useState(false);

    useEffect(() => {
        fetch("/api/auth/company/me", {
            credentials: "include"
        })
            .then(res => {
                setLoggedIn(res.ok);
                setLoading(false);
            })
            .catch(() => {
                setLoggedIn(false);
                setLoading(false);
            });
    }, []);

    if (loading) return null;
    if (loggedIn) return <Navigate to="/" replace />;
    return children;
};

export default CompanyAuthRoute;