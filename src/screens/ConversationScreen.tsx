import React, { useState } from 'react';
import {
  ArrowLeft,
  Ban,
  BellOff,
  Flag,
  MoreVertical,
  Send,
  Trash2,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useEvverse } from '../context/EvverseContext';

export const ConversationScreen: React.FC = () => {
  const {
    currentNav,
    chatThreads,
    goBack,
    sendMessage,
    toggleMuteThread,
    blockThread,
    deleteThread,
    showToast,
  } = useEvverse();

  const thread =
    chatThreads.find((t) => t.id === currentNav.threadId) || chatThreads[0];

  const [draft, setDraft] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);

  if (!thread) {
    return (
      <AppShell>
        <div className="p-6 text-center">
          <p className="font-body text-[14px] text-light-on-surface-variant">
            No conversation selected.
          </p>
          <button
            type="button"
            onClick={() => goBack('chat')}
            className="mt-4 rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 text-[14px] font-semibold cursor-pointer"
          >
            Back to Chat
          </button>
        </div>
      </AppShell>
    );
  }

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendMessage(thread.id, draft);
    setDraft('');
  };

  return (
    <AppShell>
      <header className="px-page-margin pt-6 pb-3 flex items-center justify-between gap-2 border-b border-light-outline-variant bg-light-surface-container-lowest">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => goBack('chat')}
            aria-label="Back to chat"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <span
            className={`w-10 h-10 rounded-full font-title text-[16px] font-semibold flex items-center justify-center shrink-0 ${
              thread.avatarBg === 'primary'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-secondary-container text-light-on-secondary-container'
            }`}
          >
            {thread.initials}
          </span>
          <div className="min-w-0">
            <h1 className="font-title text-[16px] leading-[22px] font-semibold text-light-on-surface truncate">
              {thread.name}
            </h1>
            <p className="font-mono text-[11px] text-light-on-surface-variant">
              {thread.evverseId}
              {thread.muted ? ' · Muted' : ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          aria-label="Chat options"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface shrink-0 cursor-pointer"
        >
          <MoreVertical className="w-5 h-5" aria-hidden="true" />
        </button>
      </header>

      <main className="flex-1 px-page-margin py-4 pb-24 flex flex-col gap-3">
        <div className="flex justify-center">
          <span className="font-body text-[12px] text-light-on-surface-variant bg-light-surface-container-low border border-light-outline-variant rounded-full px-3 py-1">
            {thread.connectedNote}
          </span>
        </div>

        {thread.messages.map((msg) =>
          msg.sender === 'them' ? (
            <div key={msg.id} className="flex flex-col items-start gap-1 max-w-[82%]">
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl rounded-tl-sm px-3 py-2">
                <p className="font-body text-[14px] leading-[20px] text-light-on-surface">
                  {msg.text}
                </p>
              </div>
              <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                {msg.time}
              </span>
            </div>
          ) : (
            <div
              key={msg.id}
              className="flex flex-col items-end gap-1 self-end max-w-[82%]"
            >
              <div className="bg-light-primary text-light-on-primary rounded-2xl rounded-tr-sm px-3 py-2">
                <p className="font-body text-[14px] leading-[20px] text-light-on-primary">
                  {msg.text}
                </p>
              </div>
              <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                {msg.time}
              </span>
            </div>
          )
        )}
      </main>

      <form
        onSubmit={handleSend}
        className="fixed bottom-0 left-1/2 -translate-x-1/2 lg:left-auto lg:right-0 lg:translate-x-0 lg:w-[calc(100%-264px)] w-full max-w-md lg:max-w-none z-20 bg-light-surface-container-lowest border-t border-light-outline-variant px-page-margin py-2.5 flex items-center gap-2"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          aria-label="Message"
          placeholder="Type a message..."
          className="flex-1 bg-light-surface-container-low border border-light-outline-variant rounded-full px-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Send message"
          className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary inline-flex items-center justify-center shrink-0 cursor-pointer hover:bg-light-primary-container"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
        </button>
      </form>

      {sheetOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Chat options"
          onClick={() => setSheetOpen(false)}
        >
          <div
            className="w-full max-w-md bg-light-surface-container-lowest rounded-t-3xl border-t border-light-outline-variant p-page-margin flex flex-col gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-light-outline-variant mx-auto mb-1" />
            <button
              type="button"
              onClick={() => {
                toggleMuteThread(thread.id);
                setSheetOpen(false);
              }}
              className="w-full text-left px-3 py-3 rounded-xl hover:bg-light-surface-container-low flex items-center gap-3 cursor-pointer"
            >
              <BellOff className="w-5 h-5 text-light-on-surface-variant" aria-hidden="true" />
              <span className="font-body text-[16px] text-light-on-surface">
                {thread.muted ? 'Unmute notifications' : 'Mute notifications'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSheetOpen(false);
                showToast(`Reported conversation with ${thread.name}`);
              }}
              className="w-full text-left px-3 py-3 rounded-xl hover:bg-light-surface-container-low flex items-center gap-3 cursor-pointer"
            >
              <Flag className="w-5 h-5 text-light-on-surface-variant" aria-hidden="true" />
              <span className="font-body text-[16px] text-light-on-surface">
                Report
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSheetOpen(false);
                blockThread(thread.id);
              }}
              className="w-full text-left px-3 py-3 rounded-xl hover:bg-light-surface-container-low flex items-center gap-3 cursor-pointer"
            >
              <Ban className="w-5 h-5 text-light-error" aria-hidden="true" />
              <span className="font-body text-[16px] text-light-error">
                Block
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSheetOpen(false);
                deleteThread(thread.id);
              }}
              className="w-full text-left px-3 py-3 rounded-xl hover:bg-light-surface-container-low flex items-center gap-3 cursor-pointer"
            >
              <Trash2 className="w-5 h-5 text-light-error" aria-hidden="true" />
              <span className="font-body text-[16px] text-light-error">
                Delete chat
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSheetOpen(false)}
              className="w-full mt-1 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface rounded-full py-3 font-label text-[14px] font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </AppShell>
  );
};
