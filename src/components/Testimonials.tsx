import { useQuery } from '@tanstack/react-query';
import { Star } from 'lucide-react';
import { getPublishedTestimonials } from '../services/testimonialService';
import { Card } from './ui';
import { PublicReveal } from './PublicReveal';

export function Testimonials() {
  const { data: reviews = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['published-testimonials'],
    queryFn: getPublishedTestimonials,
  });

  return (
    <section id="testimoni" className="scroll-mt-24 bg-background py-16 md:py-24">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8 xl:px-20">
        <PublicReveal>
          <div className="mb-8 md:mb-10">
            <h2 className="mb-4 font-heading text-[32px] leading-[1.15] font-bold tracking-tight text-foreground md:text-[42px]">Cerita dari Para Traveler</h2>
          </div>
        </PublicReveal>

        {isLoading ? (
          <div className="grid auto-cols-[85%] grid-flow-col gap-4 overflow-hidden md:grid-flow-row md:auto-cols-auto md:grid-cols-3 md:gap-6" aria-label="Memuat testimoni" aria-busy="true">
            {Array.from({ length: 3 }, (_, index) => <TestimonialSkeleton key={index} />)}
          </div>
        ) : isError ? (
          <Card className="flex flex-col items-start gap-3">
            <p className="text-body-m text-foreground">Testimoni belum dapat dimuat. Silakan coba kembali.</p>
            <button type="button" className="min-h-11 text-label font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={() => void refetch()}>Coba lagi</button>
          </Card>
        ) : reviews.length === 0 ? (
          <Card className="border-dashed py-12">
            <h3 className="font-heading text-h4 text-foreground">Belum ada testimoni</h3>
            <p className="mt-2 text-body-s text-muted-foreground">Ulasan pelanggan akan tampil di sini setelah dipublikasikan.</p>
          </Card>
        ) : (
          <div className="grid auto-cols-[85%] grid-flow-col gap-4 overflow-x-auto pb-3 snap-x snap-mandatory md:grid-flow-row md:auto-cols-auto md:grid-cols-3 md:gap-6 md:overflow-visible md:pb-0" aria-label="Testimoni pelanggan">
            {reviews.map((review, index) => (
              <PublicReveal key={review.id} delay={index * 75} className="min-w-0 snap-start">
                <Card padding="none" className="flex h-full min-w-0 flex-col">
                  <div className="flex flex-1 flex-col gap-5 p-6">
                    <div className="flex gap-1" aria-label={`Rating ${review.rating} dari 5`}>
                      {Array.from({ length: 5 }, (_, starIndex) => (
                        <Star
                          key={starIndex}
                          aria-hidden="true"
                          className={`w-4 h-4 shrink-0 ${starIndex < review.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`}
                          strokeWidth={1.75}
                        />
                      ))}
                    </div>
                    <p className="text-body-m text-foreground">“{review.review_text}”</p>
                    <div className="mt-auto flex items-center gap-3 border-t border-border pt-4">
                      <div aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-subtle font-body text-label font-semibold text-primary">
                        {getInitials(review.customer_name)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-label text-foreground">{review.customer_name}</h3>
                        <p className="truncate text-caption text-muted-foreground">Trip: {review.trip_taken}</p>
                      </div>
                    </div>
                  </div>
                </Card>
              </PublicReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function TestimonialSkeleton() {
  return (
    <Card padding="none" className="min-h-[280px] animate-pulse">
      <div className="space-y-5 p-6">
        <div className="h-4 w-24 rounded-sm bg-subtle" />
        <div className="h-24 rounded-sm bg-subtle" />
        <div className="h-12 rounded-sm bg-subtle" />
      </div>
    </Card>
  );
}

function getInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase();
}
