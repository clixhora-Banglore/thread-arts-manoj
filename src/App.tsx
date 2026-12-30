import { useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { BeforeAfter } from './components/BeforeAfter';
import { BottomBar } from './components/BottomBar';
import { FAQSection } from './components/FAQ';
import { FinalClose } from './components/FinalClose';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Marquee } from './components/Marquee';
import { MeetManoj } from './components/MeetManoj';
import { Navbar } from './components/Navbar';
import { Occasions } from './components/Occasions';
import { OrderForm, type OrderStep } from './components/OrderForm';
import { Process } from './components/Process';
import { Reactions } from './components/Reactions';
import { RealThreadStrip } from './components/RealThreadStrip';
import { Reviews } from './components/Reviews';
import { Sizes } from './components/Sizes';
import { MarginThread } from './components/ThreadMotif';
import { ORDER_FORM } from './content';
import { isDesktopPointer, prefersReducedMotion } from './utils/motion';
import { INITIAL_ORDER_DATA, type OrderData } from './utils/order';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [orderData, setOrderData] = useState<OrderData>(INITIAL_ORDER_DATA);
  const [orderStep, setOrderStep] = useState<OrderStep>(1);

  // Desktop-only Lenis smooth scrolling (native scrolling preserved on touch screens)
  useEffect(() => {
    if (!isDesktopPointer() || prefersReducedMotion()) return;

    const lenis = new Lenis({
      smoothWheel: true,
      lerp: 0.1,
    });

    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  // Soft fade-up for below-the-fold headings and cards (never affects Hero headline/buttons)
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const elements = gsap.utils.toArray<HTMLElement>('[data-reveal]');
      elements.forEach((el) => {
        gsap.from(el, {
          y: 18,
          opacity: 0,
          duration: 0.6,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        });
      });
    });

    return () => ctx.revert();
  }, []);

  const updateOrderData = (patch: Partial<OrderData>) => {
    setOrderData((prev) => ({ ...prev, ...patch }));
  };

  const scrollToOrder = () => {
    document.getElementById(ORDER_FORM.id)?.scrollIntoView({ behavior: 'auto', block: 'start' });
  };

  const handleSelectOccasion = (occasion: string) => {
    updateOrderData({ occasion });
    scrollToOrder();
  };

  const handleSelectSize = (size: string) => {
    updateOrderData({ size });
    scrollToOrder();
  };

  return (
    <div className="min-h-screen bg-ivory text-ink font-body overflow-x-clip">
      {/* Main ivory canvas with subtle paper grain and continuous margin thread */}
      <div className="relative paper-grain overflow-x-clip">
        <MarginThread />
        <Navbar />

        <main className="relative z-10 flex flex-col gap-section md:gap-20 lg:gap-24 pb-section md:pb-20 lg:pb-24">
          <Hero />
          <Marquee />
          <BeforeAfter />
          <Occasions onSelectOccasion={handleSelectOccasion} />
          <Process />
          <RealThreadStrip />
          <Reactions />
          <Reviews />
          <MeetManoj />
          <Sizes selectedSize={orderData.size} onSelectSize={handleSelectSize} />
          <OrderForm
            data={orderData}
            step={orderStep}
            onStepChange={setOrderStep}
            onUpdateData={updateOrderData}
          />
          <FAQSection />
        </main>
      </div>

      <FinalClose />
      <Footer />
      <BottomBar />
    </div>
  );
}

export default App;
