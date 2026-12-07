import { Outlet, Route, Routes } from "react-router-dom";
import LoginPage from "@/pages/LoginPage";
import VerifyOtpPage from "@/pages/VerifyOtpPage";
import AdminLoginPage from "@/pages/AdminLoginPage";
import AdminDashboardLayout from "@/pages/AdminDashboardLayout";
import AdminHomePage from "@/pages/AdminHomePage";
import AdminCategoriesPage from "@/pages/AdminCategoriesPage";
import AdminProductsPage from "@/pages/AdminProductsPage";
import AdminOrdersPage from "@/pages/AdminOrdersPage";
import HomePage from "@/pages/HomePage";
import ProductsPage from "@/pages/ProductsPage";
import ProductDetailPage from "@/pages/ProductDetailPage";
import CartPage from "@/pages/CartPage";
import CheckoutPage from "@/pages/CheckoutPage";
import ProfilePage from "@/pages/ProfilePage";
import AddressesPage from "@/pages/AddressesPage";
import OrdersPage from "@/pages/OrdersPage";
import OrderDetailPage from "@/pages/OrderDetailPage";
import ProtectedRoute from "@/routes/ProtectedRoute";
import AdminRoute from "@/routes/AdminRoute";
import RedirectIfAuthenticated from "@/routes/RedirectIfAuthenticated";
import AuthBootstrap from "@/components/auth/AuthBootstrap";
import RootRedirect from "@/components/auth/RootRedirect";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";

export default function App() {
  return (
    <AuthBootstrap>
      <Routes>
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
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
        </Route>

        <Route
          element={
            <div className="flex min-h-dvh flex-col">
              <Navbar />
              <div className="flex min-h-0 flex-1 flex-col">
                <Outlet />
              </div>
              <Footer />
            </div>
          }
        >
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

          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:slug" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/addresses" element={<AddressesPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/orders/:orderId" element={<OrderDetailPage />} />
          </Route>
        </Route>

        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </AuthBootstrap>
  );
}
