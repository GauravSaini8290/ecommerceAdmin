import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { CloudCog } from "lucide-react";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

export const useLogout = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const logout = async () => {
        try {
            let confirmLougout = confirm("are you shre want to logout");

            if (confirmLougout === false) {
                return;
            }
            setLoading(true);
            setError(null);

            const { data } = await axios.post(
                `${BACKEND_URL}/auth/logout`,
                {},
                { withCredentials: true }
            );

            navigate("/login", { replace: true })

            return {
                success: true,
                message: data?.message || "Logged out    successfully",
            };
        } catch (err) {
            const errorMessage =
                err.response?.data?.message || err.message || "Failed to logout";
            setError(errorMessage);
            return { success: false, message: errorMessage };
        } finally {
            setLoading(false);
        }
    };

    return { logout, loading, error };
};
export default useLogout;