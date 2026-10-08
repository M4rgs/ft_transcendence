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
        if (role)
            return <Navigate to="/" replace />;

        return children;
    }

    if (!role)
        return <Navigate to="/" replace />;

    if (role !== triedRole)
        return <Navigate to="/" replace />;

    return children;
};

export default AuthRoute;