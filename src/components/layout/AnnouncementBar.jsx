import { business } from "../../config/business.js";
import { Truck } from "../ui/Icons.jsx";
import "./AnnouncementBar.css";

export default function AnnouncementBar() {
  return (
    <div className="announcement">
      <div className="announcement__inner">
        <Truck size={16} aria-hidden="true" />
        <p>{business.announcement}</p>
        <span className="announcement__dot" aria-hidden="true" />
        <p className="announcement__location">{business.location}</p>
      </div>
    </div>
  );
}
