import { getHomeContent } from "@/features/content";
import { CustomerReviews } from "@/features/testimonials";

import { BenefitsSection } from "./BenefitsSection";
import { DeliveryBanner } from "./DeliveryBanner";
import { GiftCardBanner } from "./GiftCardBanner";
import { HeroSection } from "./HeroSection";
import { InstagramFeed } from "./InstagramFeed";
import { NewArrivals } from "./NewArrivals";
import { PaymentBanner } from "./PaymentBanner";

export async function HomeContent() {
  const content = await getHomeContent();

  return (
    <>
      {content.hero ? <HeroSection banner={content.hero} /> : null}
      <NewArrivals />
      <CustomerReviews />
      <PaymentBanner />
      <DeliveryBanner />
      <GiftCardBanner />
      <BenefitsSection />
      {content.instagram.length > 0 ? <InstagramFeed posts={content.instagram} /> : null}
    </>
  );
}
