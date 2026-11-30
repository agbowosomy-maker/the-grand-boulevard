import { Navigate, useLocation } from "react-router-dom";

function AdminProtectedRoute({ children }) {
    const location = useLocation();
    const token =
        localStorage.getItem("access") ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");

    if (!token) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
}

export default AdminProtectedRoute;
