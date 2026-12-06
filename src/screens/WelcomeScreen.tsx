import React from 'react';
import { ArrowRight, Flame, PartyPopper } from 'lucide-react';
import { useEvverse } from '../context/EvverseContext';
import { STITCH_IMAGES } from '../data/seedData';
import { SafeImage } from '../components/SafeImage';

export const WelcomeScreen: React.FC = () => {
  const { navigate, events, signedIn } = useEvverse();

  const handleGetStarted = () => {
    navigate(signedIn ? 'discover' : 'auth');
  };

  return (
    <div className="min-h-screen w-full bg-dark-surface-container-lowest text-light-on-surface relative overflow-hidden flex flex-col">
      <SafeImage
        src={STITCH_IMAGES.powderSplashPurple}
        alt="Vibrant purple and magenta festival color powder explosion"
        className="absolute inset-0 w-full h-full object-cover opacity-85"
      />
      <div className="absolute inset-0 bg-dark-surface-container-lowest/45" aria-hidden="true" />

      <div className="relative z-10 min-h-screen w-full max-w-md lg:max-w-5xl mx-auto flex flex-col justify-between px-page-margin py-6 lg:py-10 gap-6">
        <header className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2 bg-light-surface-container-lowest/95 border border-light-outline-variant rounded-full pl-1.5 pr-3.5 py-1">
            <span className="w-8 h-8 rounded-full bg-light-primary flex items-center justify-center text-light-on-primary">
              <PartyPopper className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-title text-[16px] leading-[22px] font-semibold text-light-on-surface">
              Evverse
            </span>
          </div>
          <span className="font-label text-[12px] leading-[16px] font-semibold text-light-on-surface bg-light-surface-container-lowest/95 border border-light-outline-variant rounded-full px-3.5 py-1.5">
            Saint Lucia
          </span>
        </header>

        <main className="flex-1 flex flex-col lg:grid lg:grid-cols-2 lg:items-center gap-4 lg:gap-8 justify-center">
          <div className="relative w-full h-52 lg:h-96 rounded-3xl border-2 border-light-surface-container-lowest overflow-hidden bg-light-surface-container-low">
            <SafeImage
              src={STITCH_IMAGES.welcomeHero}
              alt="Friends celebrating at a vibrant outdoor waterfront festival"
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-3 left-3 bg-light-surface-container-lowest/95 border border-light-outline-variant rounded-full px-3.5 py-1.5 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-light-secondary" aria-hidden="true" />
              <span className="font-label text-[12px] leading-[16px] font-semibold text-light-on-surface tabular-nums">
                {events.length + 10} events this weekend
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <section className="bg-light-surface-container-lowest/95 border border-light-outline-variant rounded-3xl p-4 lg:p-8 flex flex-col gap-2.5">
              <h1 className="font-display text-[32px] leading-[38px] lg:text-[40px] lg:leading-[46px] tracking-[-0.5px] font-extrabold text-light-on-surface text-balance">
                Events at your fingertips
              </h1>
              <p className="font-body text-[14px] leading-[20px] lg:text-[16px] lg:leading-[24px] text-light-on-surface-variant text-pretty max-w-prose">
                Find local fetes, beach retreats, and live sessions near you with clear prices, dates, and directions.
              </p>
            </section>

            <div className="hidden lg:block">
              <button
                type="button"
                onClick={handleGetStarted}
                className="w-full inline-flex items-center justify-center gap-2 bg-light-primary text-light-on-primary border-2 border-light-surface-container-lowest rounded-full px-6 py-4 font-label text-[14px] font-semibold transition-colors hover:bg-light-primary-container active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
              >
                <span>{signedIn ? 'Open Discover' : 'Get started'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </main>

        <footer className="lg:hidden flex flex-col gap-3 pb-2">
          <button
            type="button"
            onClick={handleGetStarted}
            className="w-full inline-flex items-center justify-center gap-2 bg-light-primary text-light-on-primary border-2 border-light-surface-container-lowest rounded-full px-6 py-4 font-label text-[14px] font-semibold transition-colors hover:bg-light-primary-container active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
          >
            <span>{signedIn ? 'Open Discover' : 'Get started'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </footer>
      </div>
    </div>
  );
};
