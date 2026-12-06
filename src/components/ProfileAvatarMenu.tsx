import React, { useEffect, useRef, useState } from 'react';
import {
  HelpCircle,
  LayoutGrid,
  LogIn,
  LogOut,
  QrCode,
  User,
} from 'lucide-react';
import { useEvverse } from '../context/EvverseContext';
import { SafeImage } from './SafeImage';

export const ProfileAvatarMenu: React.FC = () => {
  const { signedIn, user, navigate, logOut } = useEvverse();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div className="relative shrink-0" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account options"
        className={`w-10 h-10 rounded-full overflow-hidden shrink-0 cursor-pointer flex items-center justify-center transition-colors ${
          signedIn
            ? 'border-2 border-light-primary bg-light-surface-container-high'
            : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
        }`}
      >
        {signedIn ? (
          <SafeImage
            src={user.avatar}
            alt={user.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <User className="w-5 h-5" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Account options"
          className="absolute right-0 top-full mt-2 z-40 w-64 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-2 shadow-xl flex flex-col gap-1"
        >
          {signedIn ? (
            <>
              <div className="px-2.5 py-2 flex items-center gap-2.5 border-b border-light-outline-variant/60 mb-1">
                <SafeImage
                  src={user.avatar}
                  alt={user.name}
                  className="w-9 h-9 rounded-full object-cover border border-light-primary shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-title text-[14px] font-bold text-light-on-surface truncate">
                    {user.name}
                  </p>
                  <p className="font-mono text-[11px] text-light-primary truncate">
                    {user.evverseId}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  navigate('profile', { profileTab: 'saved' });
                }}
                className="w-full min-h-[40px] flex items-center gap-2.5 px-2.5 py-2 rounded-xl font-label text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer text-left"
              >
                <User className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                <span>Profile &amp; Saved</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  navigate('my-qr');
                }}
                className="w-full min-h-[40px] flex items-center gap-2.5 px-2.5 py-2 rounded-xl font-label text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer text-left"
              >
                <QrCode className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                <span>My QR code</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  navigate('menu');
                }}
                className="w-full min-h-[40px] flex items-center gap-2.5 px-2.5 py-2 rounded-xl font-label text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer text-left"
              >
                <LayoutGrid className="w-4 h-4 text-light-on-surface-variant shrink-0" aria-hidden="true" />
                <span>Full menu</span>
              </button>

              <div className="border-t border-light-outline-variant/60 mt-1 pt-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    logOut();
                  }}
                  className="w-full min-h-[40px] flex items-center gap-2.5 px-2.5 py-2 rounded-xl font-label text-[13px] font-semibold text-light-error hover:bg-light-error-container/30 transition-colors cursor-pointer text-left"
                >
                  <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="px-2.5 pt-1.5 pb-2 border-b border-light-outline-variant/60 flex flex-col gap-2">
                <div>
                  <p className="font-title text-[14px] font-bold text-light-on-surface">
                    Guest visitor
                  </p>
                  <p className="font-body text-[12px] leading-[16px] text-light-on-surface-variant">
                    Sign in to buy tickets &amp; save events.
                  </p>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    navigate('auth');
                  }}
                  className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 rounded-xl bg-light-primary hover:bg-light-primary-container text-light-on-primary px-3 py-2 font-label text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Sign in</span>
                </button>
              </div>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  navigate('menu');
                }}
                className="w-full min-h-[40px] flex items-center gap-2.5 px-2.5 py-2 rounded-xl font-label text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer text-left"
              >
                <LayoutGrid className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                <span>Menu &amp; settings</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  navigate('help');
                }}
                className="w-full min-h-[40px] flex items-center gap-2.5 px-2.5 py-2 rounded-xl font-label text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer text-left"
              >
                <HelpCircle className="w-4 h-4 text-light-on-surface-variant shrink-0" aria-hidden="true" />
                <span>Help</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};
