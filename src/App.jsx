import { Routes, Route } from "react-router-dom";

// User
import Home from "./pages/Home";
import Services from "./pages/Services";
import About from "./pages/About";
import Contact from "./pages/Contact";
import PlanetsPage from "./pages/PlanetsPage";
import NakshatrasPage from "./pages/NakshatrasPage";
import ArticlesPage from "./pages/ArticlesPage";
import CoursesPage from "./pages/CoursesPage";
import Booking from "./pages/Booking";
import Payment from "./pages/Payment";
import PaymentSuccess from "./pages/PaymentSuccess";

// Admin
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import BookingDetails from "./pages/BookingDetails";

// Protection
import ProtectedRoute from "./components/ProtectedRoute";

function App() {

    return (

        <Routes>

            {/* ===================== */}
            {/* USER */}
            {/* ===================== */}

            <Route
                path="/"
                element={<Home />}
            />

            <Route
                path="/services"
                element={<Services />}
            />

            <Route
                path="/about"
                element={<About />}
            />

            <Route
                path="/contact"
                element={<Contact />}
            />

            <Route
                path="/planets"
                element={<PlanetsPage />}
            />

            <Route
                path="/nakshatras"
                element={<NakshatrasPage />}
            />

            <Route
                path="/articles"
                element={<ArticlesPage />}
            />

            <Route
                path="/courses"
                element={<CoursesPage />}
            />

            <Route
                path="/booking/:id"
                element={<Booking />}
            />

            <Route
                path="/payment"
                element={<Payment />}
            />

            <Route
                path="/payment-success"
                element={<PaymentSuccess />}
            />


            {/* ===================== */}
            {/* ADMIN LOGIN */}
            {/* ===================== */}

            <Route
                path="/admin/login"
                element={<AdminLogin />}
            />


            {/* ===================== */}
            {/* ADMIN DASHBOARD */}
            {/* ===================== */}

            <Route
                path="/admin/dashboard"
                element={
                    <ProtectedRoute>
                        <AdminDashboard />
                    </ProtectedRoute>
                }
            />


            {/* ===================== */}
            {/* ADMIN BOOKING DETAILS */}
            {/* ===================== */}

            <Route
                path="/admin/bookings/:id"
                element={
                    <ProtectedRoute>
                        <BookingDetails />
                    </ProtectedRoute>
                }
            />


            {/* ===================== */}
            {/* 404 */}
            {/* ===================== */}

            <Route
                path="*"
                element={<Home />}
            />

        </Routes>
    );
}

export default App;