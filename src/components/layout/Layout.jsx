import { Outlet } from "react-router-dom";
import AnnouncementBar from "./AnnouncementBar.jsx";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";
import CartDrawer from "../cart/CartDrawer.jsx";
import "./Layout.css";

export default function Layout() {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <AnnouncementBar />
      <Navbar />
      <main id="main" className="app-main">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
