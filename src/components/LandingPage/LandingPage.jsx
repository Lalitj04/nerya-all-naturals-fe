import { Hero } from './Hero';
import { Features } from './Features';
import { ImageTextSection } from '../ImageTextSection';
import { Products } from '../Products';
import { Blog } from '../Blog';
import { blogs } from '../../data/blogs';
import productImage1 from '../../assets/images/products/product-placeholder-1.svg';
import productImage2 from '../../assets/images/products/product-placeholder-2.svg';
import productImage3 from '../../assets/images/products/product-placeholder-3.svg';
import './LandingPage.css';

const LandingPage = () => {
  const categories = [
    {
      name: 'Skincare',
      description: 'Nourish your skin with our premium natural skincare products. Made with organic ingredients for healthy, glowing skin.',
      image: productImage1,
      category: 'skincare'
    },
    {
      name: 'Haircare',
      description: 'Transform your hair with natural haircare products. Free from harsh chemicals, full of natural goodness.',
      image: productImage2,
      category: 'haircare'
    },
    {
      name: 'Edible Oils',
      description: 'Pure, cold-pressed edible oils for your wellness journey. Rich in nutrients and natural flavors.',
      image: productImage3,
      category: 'edible-oils'
    },
    {
      name: 'Body Care',
      description: 'Indulge in holistic body care essentials. Pamper yourself with our natural body care collection.',
      image: productImage1,
      category: 'body-care'
    }
  ];


  return (
    <main className="landing-page">
      <Hero />
      
      <Features />
      
      <Products products={categories} />
      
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
      
      <Blog blogs={blogs} />
    </main>
  );
};

export { LandingPage };


