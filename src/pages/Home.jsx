import HomeHero from "../components/home/HomeHero.jsx";
import BrandIntro from "../components/home/BrandIntro.jsx";
import FeaturedProducts from "../components/home/FeaturedProducts.jsx";
import WhyChoose from "../components/home/WhyChoose.jsx";
import StoryPreview from "../components/home/StoryPreview.jsx";
import CustomerReviews from "../components/home/CustomerReviews.jsx";
import InstagramSection from "../components/home/InstagramSection.jsx";
import FinalCTA from "../components/home/FinalCTA.jsx";

export default function Home() {
  return (
    <>
      <HomeHero />
      <BrandIntro />
      <FeaturedProducts />
      <WhyChoose />
      <StoryPreview />
      <CustomerReviews />
      <InstagramSection />
      <FinalCTA />
    </>
  );
}
