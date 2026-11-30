import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/common/ProtectedRoute";
import AdminProtectedRoute from "./components/common/AdminProtectedRoute";



import MainLayout from "./layouts/MainLayout";
import HomePage from "./pages/HomePage";
import MenuPage from "./pages/MenuPage";
import FoodDetailPage from "./pages/FoodDetailPage";
import AdminFoodsPage from "./pages/admin/AdminFoodsPage";
import FoodFormPage from "./pages/admin/FoodFormPage";
import MenuTaxonomyPage from "./pages/MenuTaxonomyPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrderConfirmationPage from "./pages/OrderConfirmationPage";
import CustomerOrdersPage from "./pages/CustomerOrdersPage";
import OrderTrackingPage from "./pages/OrderTrackingPage";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage";
import AdminOrderDetailPage from "./pages/admin/AdminOrderDetailPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/menu/:slug" element={<FoodDetailPage />} />
          <Route
    path="/admin/menu"
    element={<AdminFoodsPage />}
/>

<Route
    path="/admin/menu/new"
    element={<FoodFormPage />}
/>

<Route
    path="/admin/menu/:slug/edit"
    element={<FoodFormPage />}
/>
<Route
    path="/admin/menu-settings"
    element={<MenuTaxonomyPage />}
/>
<Route path="/cart" element={<CartPage />} />
<Route
  path="/checkout"
  element={
    <ProtectedRoute>
      <CheckoutPage />
    </ProtectedRoute>
  }
/>

<Route
  path="/order-confirmation/:reference"
  element={
    <ProtectedRoute>
      <OrderConfirmationPage />
    </ProtectedRoute>
  }
/>
<Route
  path="/account/orders"
  element={
    <ProtectedRoute>
      <CustomerOrdersPage />
    </ProtectedRoute>
  }
/>

<Route
  path="/account/orders/:reference"
  element={
    <ProtectedRoute>
      <OrderTrackingPage />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin/orders"
  element={
    <AdminProtectedRoute>
      <AdminOrdersPage />
    </AdminProtectedRoute>
  }
/>

<Route
  path="/admin/orders/:reference"
  element={
    <AdminProtectedRoute>
      <AdminOrderDetailPage />
    </AdminProtectedRoute>
  }
/>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
