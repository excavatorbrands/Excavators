import { useEffect } from 'react';
import AboutPage from './AboutPage.jsx';
import ResourcesPage from './ResourcesPage.jsx';
import { Header } from './Header.jsx';
import { Footer } from './Footer.jsx';
import { brands, models } from './data.js';
import { brandHeroUrl, modelUrl, brandUrl } from './catalogLinks.js';
import BrandDetailPage from './BrandDetailPage.jsx';
import ModelDetailPage from './ModelDetailPage.jsx';
import HomePage from './Home.jsx';
import BrandsPage from './BrandsPage.jsx';
import ExcavatorsPage from './ExcavatorsPage.jsx';
import PartsServicePage from './PartsServicePage.jsx';
import SolutionsPage from './SolutionsPage.jsx';
import ContactUsPage from './ContactUsPage.jsx';
import PrivacyPolicyPage from './PrivacyPolicyPage.jsx';
import TermsAndConditionsPage from './TermsAndConditionsPage.jsx';
import { t } from './i18n/translate.js';

const rawPath = window.location.pathname;
const path = rawPath.length > 1 && rawPath.endsWith('/') ? rawPath.slice(0, -1) : rawPath;
const pageBrand = brands.find((brand) => brandUrl(brand) === path);
const pageModel = models.find((model) => modelUrl(model) === path);
const modelBrand = pageModel && brands.find((brand) => brand.id === pageModel.brand);
const detailMetadata = pageBrand
  ? [`${pageBrand.name} Excavators | Iron Crest`, `Browse the ${pageBrand.name} model lineup and check pricing and availability with Iron Crest.`]
  : pageModel && [`${pageModel.brandName} ${pageModel.model} | Iron Crest`, `Explore ${pageModel.brandName} ${pageModel.model} details, pricing, booking and order enquiries.`];

const pageMetadata = {
  '/': ['Iron Crest | Excavator Solutions', 'Explore excavator brands, model examples, equipment solutions, parts and service support from Iron Crest.'],
  '/brands': ['Excavator Brands Directory | Iron Crest', 'Browse excavator brands and model examples in the Iron Crest manufacturer directory.'],
  '/excavators': ['Excavator Catalog | Iron Crest', 'Browse excavator model examples by manufacturer and machine class, and contact Iron Crest to confirm specifications and availability.'],
  '/parts-service': ['Parts & Service | Iron Crest', 'Explore excavator parts identification, maintenance planning and service support pathways from Iron Crest.'],
  '/solutions': ['Equipment Solutions | Iron Crest', 'Explore excavator applications for construction, mining, infrastructure, urban development, material handling and demolition.'],
  '/resources': ['Equipment Resources | Iron Crest', 'Explore excavator guides, maintenance resources and equipment enquiry information from Iron Crest.'],
  '/about': ['About Iron Crest | Excavator Solutions', 'Learn about Iron Crest’s multi-brand approach to excavator selection, parts support and service conversations.'],
  '/about-us': ['About Iron Crest | Excavator Solutions', 'Learn about Iron Crest’s multi-brand approach to excavator selection, parts support and service conversations.'],
  '/contact': ['Contact Us | Iron Crest Excavator Solutions', 'Contact Iron Crest, explore equipment resources and learn about the company.'],
  '/contact-us': ['Contact Us | Iron Crest Excavator Solutions', 'Contact Iron Crest, explore equipment resources and learn about the company.'],
  '/privacy-policy': ['Privacy Policy | Iron Crest', 'Read how Iron Crest handles information when you visit the website or contact the team.'],
  '/terms-and-conditions': ['Terms & Conditions | Iron Crest', 'Review the terms for using the Iron Crest website and how they differ from sales and equipment agreements.'],
};

export default function App({ language }) {
  useEffect(() => {
    const [title, description] = (detailMetadata || pageMetadata[path] || (['/service', '/parts'].includes(path) ? pageMetadata['/parts-service'] : ['Page not found | Iron Crest', 'Return to the equipment catalog.'])).map(t);
    document.title = title;

    const setMeta = (selector, attribute, value, create) => {
      let element = document.head.querySelector(selector);
      if (!element) {
        element = document.createElement(create);
        const [, key, identifier] = selector.match(/\[(\w+)="([^"]+)"\]/);
        element.setAttribute(key, identifier);
        document.head.appendChild(element);
      }
      element.setAttribute(attribute, value);
    };

    setMeta('meta[name="description"]', 'content', description, 'meta');
    setMeta('meta[property="og:title"]', 'content', title, 'meta');
    setMeta('meta[property="og:description"]', 'content', description, 'meta');
    setMeta('meta[property="og:type"]', 'content', 'website', 'meta');
    setMeta('meta[property="og:image"]', 'content', `${window.location.origin}${pageBrand ? brandHeroUrl(pageBrand) : pageModel?.image || "/images/hero-quarry.webp"}`, 'meta');
    setMeta('meta[name="twitter:card"]', 'content', 'summary_large_image', 'meta');
    setMeta('meta[name="twitter:title"]', 'content', title, 'meta');
    setMeta('meta[name="twitter:description"]', 'content', description, 'meta');

    const canonicalPath = ({ '/contact': '/contact-us', '/about-us': '/about', '/service': '/parts-service', '/parts': '/parts-service' })[path] || path;
    setMeta('link[rel="canonical"]', 'href', `${window.location.origin}${canonicalPath}`, 'link');
  }, [language]);

  if (pageBrand) return <BrandDetailPage brand={pageBrand} models={models} />;
  if (pageModel && modelBrand) return <ModelDetailPage model={pageModel} brand={modelBrand} models={models} />;
  if (path === '/brands') return <BrandsPage />;
  if (path === '/excavators') return <ExcavatorsPage />;
  if (path === '/parts-service' || path === '/parts' || path === '/service') return <PartsServicePage />;
  if (path === '/solutions') return <SolutionsPage />;
  if (path === '/resources') return <ResourcesPage />;
  if (path === '/about' || path === '/about-us') return <AboutPage />;
  if (['/contact', '/contact-us'].includes(path)) return <ContactUsPage />;
  if (path === '/privacy-policy') return <PrivacyPolicyPage />;
  if (path === '/terms-and-conditions') return <TermsAndConditionsPage />;
  if (path === "/") return <HomePage />;
  return <><Header /><main className="container missing-page"><h1>Page not found</h1><a className="btn btn-primary" href="/excavators">Browse excavators</a></main><Footer /></>;
}
