import { siteConfig } from "../../data/siteConfig.js";
import { WhatsApp } from "../ui/Icons.jsx";
import "./FloatingWhatsAppBtn.css";

export default function FloatingWhatsAppBtn() {
  const handleClick = () => {
    const url = `https://wa.me/${siteConfig.whatsappNumber.replace(/\s+/g, "")}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <a
      className="floating-whatsapp"
      href="#"
      onClick={handleClick}
      target="_blank"
      rel="noreferrer"
    >
      <WhatsApp size={28} />
    </a>
  );
}
