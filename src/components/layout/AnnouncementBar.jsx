import { useWebsiteSettings } from "../../context/WebsiteSettingsContext.jsx";
import { Truck } from "../ui/Icons.jsx";
import "./AnnouncementBar.css";

export default function AnnouncementBar() {
  const { settings, promotion } = useWebsiteSettings();

  if (!promotion.isActive) return null;

  return (
    <div className="announcement">
      <div className="announcement__inner">
        <Truck size={16} aria-hidden="true" />
        <p>{promotion.message}</p>
        <span className="announcement__dot" aria-hidden="true" />
        <p className="announcement__location">{settings.brand.location}</p>
      </div>
    </div>
  );
}
