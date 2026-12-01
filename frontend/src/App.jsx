import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/common/ProtectedRoute";
import AdminProtectedRoute from "./components/common/AdminProtectedRoute";

import MainLayout from "./layouts/MainLayout";
import HomePage from "./pages/HomePage";
import MenuPage from "./pages/MenuPage";
import FoodDetailPage from "./pages/FoodDetailPage";
import FoodFormPage from "./pages/admin/FoodFormPage";
import MenuTaxonomyPage from "./pages/MenuTaxonomyPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrderConfirmationPage from "./pages/OrderConfirmationPage";
import CustomerOrdersPage from "./pages/CustomerOrdersPage";
import OrderTrackingPage from "./pages/OrderTrackingPage";
import ReservationPage from "./pages/ReservationPage";
import MyReservationsPage from "./pages/MyReservationsPage";
import ReservationDetailPage from "./pages/ReservationDetailPage";
import WriteReviewPage from "./pages/WriteReviewPage";
import MyReviewsPage from "./pages/MyReviewsPage";
import EditReviewPage from "./pages/EditReviewPage";
import CateringPage from "./pages/CateringPage";
import PrivateEventsPage from "./pages/PrivateEventsPage";
import MyEnquiriesPage from "./pages/MyEnquiriesPage";
import EnquiryDetailPage from "./pages/EnquiryDetailPage";

import AdminFoodsPage from "./pages/admin/AdminFoodsPage";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage";
import AdminOrderDetailPage from "./pages/admin/AdminOrderDetailPage";
import AdminReservationsPage from "./pages/admin/AdminReservationsPage";
import AdminReservationSlotsPage from "./pages/admin/AdminReservationSlotsPage";
import AdminReviewsPage from "./pages/admin/AdminReviewsPage";
import AdminEnquiriesPage from "./pages/admin/AdminEnquiriesPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";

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

          <Route
            path="/reservations"
            element={<ReservationPage />}
          />

          <Route
            path="/account/reservations"
            element={
              <ProtectedRoute>
                <MyReservationsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/account/reservations/:reference"
            element={
              <ProtectedRoute>
                <ReservationDetailPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/reservations"
            element={
              <AdminProtectedRoute>
                <AdminReservationsPage />
              </AdminProtectedRoute>
            }
          />

          <Route
            path="/admin/reservation-slots"
            element={
              <AdminProtectedRoute>
                <AdminReservationSlotsPage />
              </AdminProtectedRoute>
            }
          />

          <Route
            path="/account/reviews"
            element={
              <ProtectedRoute>
                <MyReviewsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/account/reviews/write"
            element={
              <ProtectedRoute>
                <WriteReviewPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/account/reviews/:id/edit"
            element={
              <ProtectedRoute>
                <EditReviewPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/reviews"
            element={
              <AdminProtectedRoute>
                <AdminReviewsPage />
              </AdminProtectedRoute>
            }
          />
          {/* Public service pages */}
<Route path="/catering" element={<CateringPage />} />
<Route path="/private-events" element={<PrivateEventsPage />} />

{/* Customer account pages */}
<Route
  path="/account/enquiries"
  element={
    <ProtectedRoute>
      <MyEnquiriesPage />
    </ProtectedRoute>
  }
/>

<Route
  path="/account/enquiries/:type/:id"
  element={
    <ProtectedRoute>
      <EnquiryDetailPage />
    </ProtectedRoute>
  }
/>

{/* Administrator pages */}
<Route
  path="/admin/enquiries/catering"
  element={
    <AdminProtectedRoute>
      <AdminEnquiriesPage type="catering" />
    </AdminProtectedRoute>
  }
/>

<Route
  path="/admin/enquiries/private-events"
  element={
    <AdminProtectedRoute>
      <AdminEnquiriesPage type="private-events" />
    </AdminProtectedRoute>
  }
/>
<Route
  path="/admin"
  element={
    <AdminProtectedRoute>
      <AdminDashboardPage />
    </AdminProtectedRoute>
  }
/>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
