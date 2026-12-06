import HomeHero from "../components/home/HomeHero.jsx";
import BrandIntro from "../components/home/BrandIntro.jsx";
import FeaturedProducts from "../components/home/FeaturedProducts.jsx";
import WhyChoose from "../components/home/WhyChoose.jsx";
import StoryPreview from "../components/home/StoryPreview.jsx";
import CustomerReviews from "../components/home/CustomerReviews.jsx";
import InstagramSection from "../components/home/InstagramSection.jsx";
import FinalCTA from "../components/home/FinalCTA.jsx";
import { useWebsiteSettings } from "../context/WebsiteSettingsContext.jsx";

export default function Home() {
  const { settings } = useWebsiteSettings();
  const { sections } = settings;

  return (
    <>
      <HomeHero />
      {sections.brandIntro && <BrandIntro />}
      {sections.featuredProducts && <FeaturedProducts />}
      {sections.whyChoose && <WhyChoose />}
      {sections.storyPreview && <StoryPreview />}
      {sections.customerReviews && <CustomerReviews />}
      {sections.instagram && <InstagramSection />}
      {sections.finalCta && <FinalCTA />}
    </>
  );
}
