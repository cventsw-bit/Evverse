import React, { useMemo, useState } from 'react';
import { QrCode, ScanLine, Search } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { ProfileAvatarMenu } from '../components/ProfileAvatarMenu';
import { useEvverse } from '../context/EvverseContext';

export const ChatScreen: React.FC = () => {
  const {
    chatRequests,
    chatThreads,
    navigate,
    acceptChatRequest,
    blockChatRequest,
    openConversation,
  } = useEvverse();

  const [query, setQuery] = useState('');

  const filteredThreads = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chatThreads;
    return chatThreads.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.lastMessage.toLowerCase().includes(q) ||
        t.evverseId.toLowerCase().includes(q)
    );
  }, [chatThreads, query]);

  return (
    <AppShell showBottomNav activeTab="chat">
      <header className="px-page-margin pt-6 pb-3 flex items-center justify-between gap-3">
        <h1 className="font-headline text-[22px] lg:text-[26px] leading-[28px] font-bold text-light-on-surface">
          Chat
        </h1>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('scan-code')}
            aria-label="Scan QR code"
            className="inline-flex items-center justify-center w-10 h-10 bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant rounded-full hover:bg-light-surface-container-low cursor-pointer"
          >
            <ScanLine className="w-5 h-5" aria-hidden="true" />
          </button>
          <ProfileAvatarMenu />
        </div>
      </header>

      <main className="flex-1 px-page-margin pb-28 lg:pb-12 flex flex-col gap-4">
        <div className="relative">
          <Search
            className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search chats"
            placeholder="Search chats"
            className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-full pl-10 pr-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
          />
        </div>

        <div className="bg-light-surface-container-low border border-light-outline-variant rounded-2xl px-3 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <QrCode className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
            <p className="font-body text-[12px] text-light-on-surface-variant">
              Scan a friend&apos;s QR code to start a chat
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('scan-code')}
            className="font-label text-[12px] font-semibold text-light-primary shrink-0 hover:underline cursor-pointer"
          >
            Scan
          </button>
        </div>

        {chatRequests.map((req) => (
          <section
            key={req.id}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3 flex flex-col gap-2.5"
            aria-label="New chat request"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-11 h-11 rounded-full bg-light-secondary-container text-light-on-secondary-container font-title text-[16px] font-semibold flex items-center justify-center shrink-0">
                  {req.initials}
                </span>
                <div className="min-w-0">
                  <p className="font-title text-[16px] font-semibold text-light-on-surface truncate">
                    {req.name}
                  </p>
                  <p className="font-body text-[12px] text-light-on-surface-variant">
                    {req.timeAgo}
                  </p>
                </div>
              </div>
              <span className="font-label text-[11px] font-semibold text-light-on-secondary-container bg-light-secondary-container rounded-full px-2.5 py-1 shrink-0">
                Request
              </span>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => acceptChatRequest(req.id)}
                className="flex-1 inline-flex items-center justify-center bg-light-primary text-light-on-primary rounded-full py-2 font-label text-[14px] font-semibold cursor-pointer hover:bg-light-primary-container"
              >
                Accept
              </button>
              <button
                type="button"
                onClick={() => blockChatRequest(req.id)}
                className="flex-1 inline-flex items-center justify-center bg-light-surface-container-low text-light-on-surface border border-light-outline-variant rounded-full py-2 font-label text-[14px] font-semibold cursor-pointer hover:bg-light-surface-container"
              >
                Block
              </button>
            </div>
          </section>
        ))}

        <section className="flex flex-col gap-2" aria-labelledby="messages-heading">
          <h2
            id="messages-heading"
            className="font-title text-[16px] font-semibold text-light-on-surface"
          >
            Messages
          </h2>

          {filteredThreads.length === 0 ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 text-center">
              <p className="font-body text-[14px] text-light-on-surface-variant">
                No conversations match &ldquo;{query}&rdquo;.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2 lg:grid lg:grid-cols-2 lg:gap-3">
              {filteredThreads.map((thread) => (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => openConversation(thread.id)}
                  className="w-full text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3 flex items-center gap-3 hover:border-light-primary/40 transition-colors cursor-pointer"
                >
                  <span
                    className={`w-12 h-12 rounded-full font-title text-[16px] font-semibold flex items-center justify-center shrink-0 ${
                      thread.avatarBg === 'primary'
                        ? 'bg-light-primary text-light-on-primary'
                        : thread.avatarBg === 'secondary'
                        ? 'bg-light-secondary-container text-light-on-secondary-container'
                        : 'bg-light-surface-container-high text-light-on-surface'
                    }`}
                  >
                    {thread.initials}
                  </span>
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-title text-[16px] font-semibold text-light-on-surface truncate">
                        {thread.name}
                      </h3>
                      <span
                        className={`font-body text-[12px] tabular-nums shrink-0 ${
                          thread.unreadCount > 0
                            ? 'text-light-primary font-semibold'
                            : 'text-light-on-surface-variant'
                        }`}
                      >
                        {thread.lastTime}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`font-body text-[14px] truncate ${
                          thread.unreadCount > 0
                            ? 'text-light-on-surface font-medium'
                            : 'text-light-on-surface-variant'
                        }`}
                      >
                        {thread.lastMessage}
                      </p>
                      {thread.unreadCount > 0 && (
                        <span className="font-mono text-[11px] bg-light-secondary text-light-on-secondary rounded-full px-2 py-0.5 tabular-nums shrink-0">
                          {thread.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </main>
    </AppShell>
  );
};
