import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import axios from "axios";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

const AdminRoute = ({ children }) => {
    // null = checking, "admin" = allowed, "user" = logged in but not admin, "guest" = not logged in
    const [status, setStatus] = useState(null);

    useEffect(() => {
        const checkAdmin = async () => {
            try {
                const { data } = await axios.get(`${BACKEND_URL}/auth/admin-check`, {
                    withCredentials: true,
                });
                setStatus(data.success ? "admin" : "guest");
            } catch (error) {
                if (error.response?.status === 403) {
                    setStatus("user"); // logged in, but admin nahi
                } else {
                    setStatus("guest"); // 401 ya network error
                }
            }
        };

        checkAdmin();
    }, []);

    if (status === null) {
        return <h2>Loading...</h2>;
    }

    if (status === "guest") {
        return <Navigate to="/login" replace />;
    }

    return children;
};

export default AdminRoute;