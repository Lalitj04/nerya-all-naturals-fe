# Images Directory

This directory contains all images used in the Nerya All Naturals application.

## Folder Structure

### `/products`
- Product images (e.g., creams, lotions, soaps)
- Naming convention: `product-name-variant.jpg` 
- Example: `lavender-soap-1.jpg`, `rose-cream-front.jpg`

### `/hero`
- Hero/banner section images
- Large format images for landing page
- Naming convention: `hero-section-name.jpg`
- Example: `hero-main.jpg`, `banner-promo.jpg`

### `/icons`
- Small icons and SVG graphics
- UI elements like feature icons
- Example: `organic-icon.svg`, `cruelty-free.svg`

### `/logo`
- Brand logo in different formats
- Example: `logo.svg`, `logo-white.png`, `logo-icon.svg`

### `/backgrounds`
- Background patterns and textures
- Decorative elements
- Example: `texture-natural.jpg`, `pattern-floral.svg`

### `/team`
- Team member photos
- About page images
- Example: `founder.jpg`, `team-group.jpg`

## Usage

Import images in your components:

```jsx
import heroImage from '@/assets/images/hero/hero-main.jpg';
import productImage from '@/assets/images/products/lavender-soap.jpg';

const Component = () => {
  return <img src={heroImage} alt="Natural products" />;
};
```

## Image Guidelines

- **Format:** Use WebP for photos, SVG for icons/logos
- **Size:** Optimize images before upload (max 500KB for products, 1MB for hero)
- **Naming:** Use lowercase with hyphens (kebab-case)
- **Alt Text:** Always provide descriptive alt text for accessibility
- **Responsive:** Provide multiple sizes for responsive images when needed

## Public Images

For images that don't need processing (like favicons), use `/public/images/` instead.


