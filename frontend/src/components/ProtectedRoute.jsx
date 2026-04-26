import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import LoadingSpinner from "./LoadingSpinner";

const getDashboardForRole = (role) => {
    if (role === "caregiver") {
        return "/caregiver/dashboard";
    }

    return "/dashboard";
};

function ProtectedRoute({ children, role }) {
    const [authState, setAuthState] = useState({
        checking: true,
        token: null,
        user: null,
    });

    useEffect(() => {
        const token = localStorage.getItem("token");
        const userString = localStorage.getItem("user");

        let user = null;

        if (userString) {
            try {
                user = JSON.parse(userString);
            } catch (error) {
                localStorage.removeItem("user");
            }
        }

        setAuthState({
            checking: false,
            token,
            user,
        });
    }, []);

    if (authState.checking) {
        return <LoadingSpinner label="Checking access..." />;
    }

    if (!authState.token || !authState.user) {
        return <Navigate to="/login" replace />;
    }

    if (role && authState.user.role !== role) {
        return <Navigate to={getDashboardForRole(authState.user.role)} replace />;
    }

    return children;
}

export default ProtectedRoute;
