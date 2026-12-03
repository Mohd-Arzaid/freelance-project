import { Route, Routes } from "react-router-dom";
import LoginPage from "@/pages/LoginPage";
import VerifyOtpPage from "@/pages/VerifyOtpPage";
import AdminLoginPage from "@/pages/AdminLoginPage";
import AdminDashboardLayout from "@/pages/AdminDashboardLayout";
import AdminHomePage from "@/pages/AdminHomePage";
import AdminCategoriesPage from "@/pages/AdminCategoriesPage";
import HomePage from "@/pages/HomePage";
import ProfilePage from "@/pages/ProfilePage";
import AddressesPage from "@/pages/AddressesPage";
import ProtectedRoute from "@/routes/ProtectedRoute";
import AdminRoute from "@/routes/AdminRoute";
import RedirectIfAuthenticated from "@/routes/RedirectIfAuthenticated";
import AuthBootstrap from "@/components/auth/AuthBootstrap";
import RootRedirect from "@/components/auth/RootRedirect";

export default function App() {
  return (
    <AuthBootstrap>
      <Routes>
        <Route
          path="/login"
          element={
            <RedirectIfAuthenticated>
              <LoginPage />
            </RedirectIfAuthenticated>
          }
        />
        <Route
          path="/verify-otp"
          element={
            <RedirectIfAuthenticated>
              <VerifyOtpPage />
            </RedirectIfAuthenticated>
          }
        />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboardLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminHomePage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
        </Route>
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/addresses"
          element={
            <ProtectedRoute>
              <AddressesPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </AuthBootstrap>
  );
}
