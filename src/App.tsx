import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { TourSection } from './components/TourSection';
import { WhyChooseUs } from './components/WhyChooseUs';
import { GallerySection } from './components/GallerySection';
import { Testimonials } from './components/Testimonials';
import { ConsultationBanner } from './components/ConsultationBanner';
import { Footer } from './components/Footer';
import { TourModal } from './components/TourModal';
import { PackageBookingModal } from './components/PackageBookingModal';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { getPublicPackages } from './services/packageService';
import type { TourPackageWithGalleries } from './services/packageService';

export default function App() {
  const [selectedTour, setSelectedTour] = useState<TourPackageWithGalleries | null>(null);
  const [bookingPackage, setBookingPackage] = useState<TourPackageWithGalleries | null>(null);
  const [destinationFilter, setDestinationFilter] = useState('');
  const [durationFilter, setDurationFilter] = useState('');
  const { data: publicPackages = [], isLoading: isPackagesLoading } = useQuery({
    queryKey: ['public-packages'],
    queryFn: getPublicPackages,
  });

  const applyPackageSearch = (destination: string, duration: string) => {
    setDestinationFilter(destination);
    setDurationFilter(duration);
    document.getElementById('paket-wisata')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <Navbar />
      <main id="beranda">
        <Hero packages={publicPackages} isLoading={isPackagesLoading} onSearch={applyPackageSearch} />
        <TourSection
          onSelectTour={setSelectedTour}
          onBookTour={setBookingPackage}
          destinationFilter={destinationFilter}
          durationFilter={durationFilter}
          onClearFilters={() => {
            setDestinationFilter('');
            setDurationFilter('');
          }}
        />
        <WhyChooseUs />
        <GallerySection packages={publicPackages} onSelectTour={setSelectedTour} />
        <Testimonials />
        <ConsultationBanner />
      </main>
      <Footer />

      <TourModal
        tour={selectedTour}
        isOpen={Boolean(selectedTour)}
        onClose={() => setSelectedTour(null)}
        onBookNow={(tour) => {
          setSelectedTour(null);
          setBookingPackage(tour);
        }}
      />
      <PackageBookingModal
        packages={publicPackages}
        selectedPackage={bookingPackage}
        onClose={() => setBookingPackage(null)}
      />
      <FloatingWhatsApp />
    </div>
  );
}
