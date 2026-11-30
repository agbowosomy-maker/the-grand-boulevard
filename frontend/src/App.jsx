import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import HomePage from "./pages/HomePage";
import MenuPage from "./pages/MenuPage";
import FoodDetailPage from "./pages/FoodDetailPage";
import AdminFoodsPage from "./pages/admin/AdminFoodsPage";
import FoodFormPage from "./pages/admin/FoodFormPage";
import MenuTaxonomyPage from "./pages/MenuTaxonomyPage";
import CartPage from "./pages/CartPage";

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
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
