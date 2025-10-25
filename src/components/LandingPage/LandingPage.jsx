import { Header } from './Header';
import { Hero } from './Hero';
import { Features } from './Features';
import { Footer } from './Footer';
import { ImageTextSection } from '../ImageTextSection';
import productImage1 from '../../assets/images/products/product-placeholder-1.svg';
import productImage2 from '../../assets/images/products/product-placeholder-2.svg';
import productImage3 from '../../assets/images/products/product-placeholder-3.svg';
import './LandingPage.css';

const LandingPage = () => {
  return (
    <div className="landing-page">
      <Header />
      <main>
        <Hero />
        
        <ImageTextSection
          imageUrl={productImage1}
          heading="Premium Skincare Essentials"
          paragraph="Experience the power of nature with our handcrafted skincare collection. Made from organic ingredients sourced from local farms, each product is carefully formulated to nourish and rejuvenate your skin naturally."
          alignment="left"
          buttonText="Explore Skincare"
        />

        <ImageTextSection
          imageUrl={productImage2}
          heading="Hair Care That Cares"
          paragraph="Transform your hair care routine with our natural hair products. Free from harsh chemicals and sulfates, our formulas promote healthy, shiny hair while being gentle on your scalp and the environment."
          alignment="right"
          buttonText="Shop Hair Care"
        />

        <ImageTextSection
          imageUrl={productImage3}
          heading="Body & Wellness Collection"
          paragraph="Indulge in holistic wellness with our body care essentials. From luxurious bath products to nourishing body oils, discover natural solutions that pamper your skin and calm your senses."
          alignment="left"
          buttonText="View Collection"
        />
        
        <Features />
      </main>
      <Footer />
    </div>
  );
};

export { LandingPage };


