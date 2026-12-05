import { siteConfig } from "../../data/siteConfig.js";
import "./AnnouncementBar.css";

export default function AnnouncementBar() {
  return (
    <div className="announcement-bar">
      <span>{siteConfig.announcementText}</span>
    </div>
  );
}
