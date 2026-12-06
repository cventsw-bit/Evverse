import React, { useState } from 'react';
import { ArrowLeft, Loader2, MapPin, PartyPopper, ShieldCheck, X } from 'lucide-react';
import { useEvverse } from '../context/EvverseContext';
import { STITCH_IMAGES } from '../data/seedData';
import { SafeImage } from '../components/SafeImage';

export const AuthScreen: React.FC = () => {
  const { navigate, signInWithGoogle, skipSignIn, user, authLoading } = useEvverse();
  const [locationAccess, setLocationAccess] = useState(user.locationAccess);

  const handleGoogleContinue = async () => {
    await signInWithGoogle(locationAccess);
  };

  return (
    <div className="min-h-screen w-full bg-light-surface text-light-on-surface font-body relative overflow-hidden flex flex-col">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <SafeImage
          src={STITCH_IMAGES.powderSplashPurple}
          alt=""
          className="w-full h-full object-cover object-center opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-light-surface/15 via-light-surface/40 to-light-surface/25" />
      </div>

      <div className="relative z-10 min-h-screen w-full max-w-md lg:max-w-lg mx-auto flex flex-col px-page-margin py-6 gap-6">
        <header className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() => navigate('welcome')}
            aria-label="Back to welcome"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-light-primary flex items-center justify-center text-light-on-primary">
              <PartyPopper className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-title text-[18px] leading-[24px] font-bold text-light-on-surface">
              Evverse
            </span>
          </div>
          <button
            type="button"
            onClick={skipSignIn}
            aria-label="Skip sign in"
            title="Skip sign in"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>

        <main className="flex-1 flex flex-col justify-center gap-6">
          <section className="flex flex-col gap-2">
            <h1 className="font-display text-[32px] leading-[38px] font-extrabold tracking-[-0.5px] text-light-on-surface text-balance">
              Sign in to Evverse
            </h1>
            <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant">
              Sign in with your Google account to buy tickets, RSVP to Saint Lucia events, and save your favourite plans — or tap X above to browse first.
            </p>
          </section>

          <section className="flex flex-col gap-3">
            <button
              type="button"
              disabled={authLoading}
              onClick={handleGoogleContinue}
              className="w-full min-h-[54px] inline-flex items-center justify-center gap-3 bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface rounded-full px-6 py-4 font-label text-[15px] font-semibold hover:bg-light-surface-container-low transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
            >
              {authLoading ? (
                <Loader2 className="w-5 h-5 animate-spin text-light-primary" aria-hidden="true" />
              ) : (
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
              )}
              <span>{authLoading ? 'Signing in...' : 'Continue with Google'}</span>
            </button>

            <label className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3.5 flex items-center justify-between gap-3 cursor-pointer">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="font-title text-[16px] leading-[22px] font-semibold text-light-on-surface">
                    Allow location access
                  </span>
                  <span className="font-body text-[12px] leading-[18px] text-light-on-surface-variant">
                    Find nearby events within 15 km
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={locationAccess}
                onChange={(e) => setLocationAccess(e.target.checked)}
                aria-label="Allow location access"
                className="w-5 h-5 rounded accent-light-primary border-light-outline-variant focus:ring-0 cursor-pointer"
              />
            </label>

            <div className="bg-light-surface-container-lowest/90 border border-light-outline-variant rounded-2xl p-3.5 flex items-start gap-3">
              <span className="w-9 h-9 rounded-full bg-light-primary/10 text-light-primary flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-0.5">
                <p className="font-label text-[13px] font-semibold text-light-on-surface">
                  Synced across your devices
                </p>
                <p className="font-body text-[12px] leading-[17px] text-light-on-surface-variant">
                  Saved events, purchased passes, QR chats, and organiser albums stay securely stored with your Google account.
                </p>
              </div>
            </div>
          </section>

          <button
            type="button"
            onClick={skipSignIn}
            className="w-full min-h-[44px] rounded-full bg-light-surface-container-lowest/85 border border-light-outline-variant text-light-on-surface py-3 font-label text-[14px] font-semibold hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            Continue browsing without signing in
          </button>
        </main>
      </div>
    </div>
  );
};
