import { lazy, Suspense, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Layout from "./components/layout/Layout.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import Home from "./pages/Home.jsx";
import Shop from "./pages/Shop.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import WhyCraftbloom from "./pages/WhyCraftbloom.jsx";
import CustomerReviews from "./pages/CustomerReviews.jsx";
import NotFound from "./pages/NotFound.jsx";
import SplashScreen from "./components/SplashScreen.jsx";

const AdminAuthProvider = lazy(
  () => import("./components/admin/AdminAuthProvider.jsx")
);
const AdminRoute = lazy(() => import("./components/admin/AdminRoute.jsx"));
const AdminRoleRoute = lazy(
  () => import("./components/admin/AdminRoleRoute.jsx")
);
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin.jsx"));
const AdminAcceptInvite = lazy(
  () => import("./pages/admin/AdminAcceptInvite.jsx")
);
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard.jsx"));
const AdminOverview = lazy(() => import("./pages/admin/AdminOverview.jsx"));
const AdminProducts = lazy(() => import("./pages/admin/AdminProducts.jsx"));
const AddProduct = lazy(() => import("./pages/admin/AddProduct.jsx"));
const EditProduct = lazy(() => import("./pages/admin/EditProduct.jsx"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings.jsx"));
const AdminWebsiteEditor = lazy(
  () => import("./pages/admin/AdminWebsiteEditor.jsx")
);
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers.jsx"));
const AdminPromotions = lazy(
  () => import("./pages/admin/AdminPromotions.jsx")
);
const AdminCategories = lazy(
  () => import("./pages/admin/AdminCategories.jsx")
);
const AdminPlaceholder = lazy(
  () => import("./pages/admin/AdminPlaceholder.jsx")
);

export default function App() {
  const { pathname } = useLocation();
  const [introDone, setIntroDone] = useState(
    () => localStorage.getItem("craftbloom_introSeen") === "true"
  );
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");
  const showSplash = !introDone && !isAdminPath;

  return (
    <>
      {!showSplash ? (
        <>
          <ScrollToTop />
          <Routes>
            <Route
              path="admin"
              element={
                <Suspense
                  fallback={
                    <main
                      style={{
                        minHeight: "100vh",
                        display: "grid",
                        placeItems: "center",
                      }}
                    >
                      Loading private workspace…
                    </main>
                  }
                >
                  <AdminAuthProvider />
                </Suspense>
              }
            >
              <Route path="login" element={<AdminLogin />} />
              <Route
                path="accept-invite"
                element={<AdminAcceptInvite />}
              />
              <Route element={<AdminRoute />}>
                <Route element={<AdminDashboard />}>
                  <Route index element={<AdminOverview />} />
                  <Route
                    element={
                      <AdminRoleRoute
                        roles={["Owner", "Admin", "Product Manager"]}
                      />
                    }
                  >
                    <Route path="products" element={<AdminProducts />} />
                    <Route path="categories" element={<AdminCategories />} />
                    <Route path="products/new" element={<AddProduct />} />
                    <Route path="products/:id/edit" element={<EditProduct />} />
                    <Route
                      path="orders"
                      element={
                        <AdminPlaceholder
                          eyebrow="Future-ready"
                          title="Orders"
                          description="Order management can be connected here when online ordering is enabled."
                        />
                      }
                    />
                    <Route
                      path="promotions"
                      element={<AdminPromotions />}
                    />
                  </Route>
                  <Route
                    element={
                      <AdminRoleRoute roles={["Owner", "Admin", "Editor"]} />
                    }
                  >
                    <Route path="settings" element={<AdminSettings />} />
                    <Route
                      path="website"
                      element={<AdminWebsiteEditor />}
                    />
                  </Route>
                  <Route element={<AdminRoleRoute roles={["Owner"]} />}>
                    <Route path="users" element={<AdminUsers />} />
                  </Route>
                </Route>
              </Route>
            </Route>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="shop" element={<Shop />} />
              <Route path="product/:slug" element={<ProductDetail />} />
              <Route path="cart" element={<Cart />} />
              <Route path="checkout" element={<Checkout />} />
              <Route path="about" element={<About />} />
              <Route path="why" element={<WhyCraftbloom />} />
              <Route path="reviews" element={<CustomerReviews />} />
              <Route path="contact" element={<Contact />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </>
      ) : (
        <SplashScreen onIntroComplete={() => setIntroDone(true)} />
      )}
    </>
  );
}
