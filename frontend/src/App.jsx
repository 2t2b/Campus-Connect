import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import About from "./pages/About";
import Home from "./pages/Home";
import Browse from "./pages/Browse";
import ItemDetail from "./pages/ItemDetails";
import ReportItem from "./pages/ReportItem";
import MyActivity from "./pages/MyActivity";
import Admin from "./pages/Admin";
import Register from "./pages/Register";
import NotFoundPage from "./pages/NotFoundPage";
import { useAuth } from "./components/AuthContext";

function ProtectedRoute({ children, adminOnly }) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <p>Verifying your session...</p>
            </div>
        );
    }

    if (!user || (adminOnly && user.role !== "admin")) {
        return <Navigate to="/" replace />;
    }

    return children;
}

function App() {
    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">
                <Routes>
                    <Route path="/about" element={<About />} />
                    <Route path="/" element={<Home />} />
                    <Route path="/browse" element={<Browse/>} />
                    <Route path="/items/:id" element={<ItemDetail />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/report" element={<ProtectedRoute><ReportItem /></ProtectedRoute>} />
                    <Route path="/report-found/:id" element={<ProtectedRoute><ReportItem /></ProtectedRoute>} />
                    <Route path="/my" element={<ProtectedRoute><MyActivity /></ProtectedRoute>} />
                    <Route path="/admin" element={<ProtectedRoute adminOnly><Admin /></ProtectedRoute>} />
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </main>
            <Footer />
        </div>
    );
}

export default App;
