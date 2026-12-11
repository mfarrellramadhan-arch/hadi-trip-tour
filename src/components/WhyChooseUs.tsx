import { CalendarDays, CreditCard, MessageCircle, UsersRound } from 'lucide-react';
import { Card } from './ui';
import { PublicReveal } from './PublicReveal';

const benefits = [
  { icon: CalendarDays, title: 'Itinerary Transparan', description: 'Rute, durasi, dan agenda harian jelas sebelum Anda berangkat.' },
  { icon: CreditCard, title: 'Harga Jelas Tanpa Biaya Tersembunyi', description: 'Ketahui yang termasuk dan tidak termasuk, sejak awal pemesanan.' },
  { icon: MessageCircle, title: 'Konsultasi Gratis via WhatsApp', description: 'Diskusikan rute, jadwal, dan anggaran dengan tim kami sebelum memilih paket.' },
  { icon: UsersRound, title: 'Grup Kecil, Jadwal Fleksibel', description: 'Nikmati perjalanan yang lebih personal dengan pilihan jadwal Anda.' },
];

export function WhyChooseUs() {
  return (
    <section id="keunggulan" className="scroll-mt-24 border-y border-border bg-surface py-16 md:py-24">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-5 md:px-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16 xl:px-20">
        <PublicReveal>
          <div>
            <h2 className="mb-3 font-heading text-[32px] leading-[1.15] font-bold tracking-tight text-foreground md:text-[42px]">Perjalanan Tenang, Biaya Lebih Terukur</h2>
            <p className="max-w-prose text-body-m text-muted-foreground">Konsultasikan rute dan anggaran Anda gratis melalui WhatsApp. Kami bantu menyusun itinerary yang jelas, menyesuaikan pilihan dengan budget, dan menjelaskan harga tanpa biaya tersembunyi sebelum Anda memesan.</p>
          </div>
        </PublicReveal>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {benefits.map(({ icon: Icon, title, description }, index) => (
            <PublicReveal key={title} delay={index * 75}>
              <Card className="flex h-full gap-4">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-primary">
                  <Icon aria-hidden="true" className="w-6 h-6 shrink-0" strokeWidth={1.75} />
                </div>
                <div className="min-w-0 space-y-2">
                  <h3 className="font-heading text-h4 text-foreground">{title}</h3>
                  <p className="text-body-s text-muted-foreground">{description}</p>
                </div>
              </Card>
            </PublicReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
