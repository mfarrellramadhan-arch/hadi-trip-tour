import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { TourSection } from './components/TourSection';
import { WhyChooseUs } from './components/WhyChooseUs';
import { GallerySection } from './components/GallerySection';
import { Testimonials } from './components/Testimonials';
import { ConsultationBanner } from './components/ConsultationBanner';
import { Footer } from './components/Footer';
import { PackageBookingModal } from './components/PackageBookingModal';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { SeoHead } from './components/SeoHead';
import { getPublicPackages } from './services/packageService';
import type { TourPackageWithGalleries } from './services/packageService';
import { getPublishedTestimonials } from './services/testimonialService';
import { usePublicSettings } from './hooks/usePublicSettings';
import {
  HOME_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
  packageDetailPath,
} from './lib/seo';

export default function App() {
  const navigate = useNavigate();
  const [bookingPackage, setBookingPackage] = useState<TourPackageWithGalleries | null>(null);
  const [destinationFilter, setDestinationFilter] = useState('');
  const [durationFilter, setDurationFilter] = useState('');
  const { data: publicPackages = [], isLoading: isPackagesLoading } = useQuery({
    queryKey: ['public-packages'],
    queryFn: getPublicPackages,
  });
  const { data: settings } = usePublicSettings();
  const { data: testimonials = [] } = useQuery({
    queryKey: ['published-testimonials'],
    queryFn: getPublishedTestimonials,
  });

  const businessName = settings?.business_name?.trim() || settings?.site_name?.trim() || settings?.company_name?.trim() || SITE_NAME;
  const seoTitle = `${businessName} | Paket Wisata & Tour Indonesia Terpercaya, Harga Transparan`;
  const seoDescription = HOME_DESCRIPTION;
  const seoImage = settings?.hero_banner_url ? absoluteUrl(settings.hero_banner_url) : undefined;
  const whatsappDigits = settings?.whatsapp_number?.replace(/\D/g, '');
  const instagramUrl = settings?.instagram_url?.trim();

  const ratings = testimonials.map((testimonial) => testimonial.rating).filter((rating) => Number.isFinite(rating));
  const averageRating = ratings.length > 0 ? ratings.reduce((total, rating) => total + rating, 0) / ratings.length : null;

  const travelAgencyJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: businessName,
    description: HOME_DESCRIPTION,
    url: SITE_URL,
    image: seoImage,
    logo: seoImage,
    areaServed: 'Indonesia',
    priceRange: 'Rp',
    ...(whatsappDigits
      ? {
          telephone: `+${whatsappDigits}`,
          contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'customer service',
            telephone: `+${whatsappDigits}`,
            availableLanguage: ['id', 'en'],
            areaServed: 'ID',
          },
        }
      : {}),
    ...(settings?.email?.trim() ? { email: settings.email.trim() } : {}),
    ...(settings?.office_address?.trim()
      ? {
          address: {
            '@type': 'PostalAddress',
            streetAddress: settings.office_address.trim(),
            addressCountry: 'ID',
          },
        }
      : { address: { '@type': 'PostalAddress', addressCountry: 'ID' } }),
    ...(instagramUrl ? { sameAs: [instagramUrl] } : {}),
    ...(averageRating !== null
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: Number(averageRating.toFixed(1)),
            reviewCount: testimonials.length,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
  };

  const handleViewPackage = (tour: TourPackageWithGalleries) => {
    navigate(packageDetailPath(tour.slug));
  };

  const applyPackageSearch = (destination: string, duration: string) => {
    setDestinationFilter(destination);
    setDurationFilter(duration);
    document.getElementById('paket-wisata')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        canonical="/"
        image={seoImage}
        type="website"
        jsonLd={travelAgencyJsonLd}
      />
      <Navbar />
      <main id="beranda">
        <Hero packages={publicPackages} isLoading={isPackagesLoading} onSearch={applyPackageSearch} />
        <TourSection
          onBookTour={setBookingPackage}
          destinationFilter={destinationFilter}
          durationFilter={durationFilter}
          onClearFilters={() => {
            setDestinationFilter('');
            setDurationFilter('');
          }}
        />
        <WhyChooseUs />
        <GallerySection packages={publicPackages} onSelectTour={handleViewPackage} />
        <Testimonials />
        <ConsultationBanner />
      </main>
      <Footer />

      <PackageBookingModal
        packages={publicPackages}
        selectedPackage={bookingPackage}
        onClose={() => setBookingPackage(null)}
      />
      <FloatingWhatsApp />
    </div>
  );
}
