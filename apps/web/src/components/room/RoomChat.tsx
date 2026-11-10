'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Send, Smile, MessageCircle } from 'lucide-react';

interface ChatMsg {
  id: string;
  senderId: string;
  message: string;
  timestamp: string;
}

interface RoomChatProps {
  messages: ChatMsg[];
  currentUserId: string;
  onSendMessage: (text: string) => void;
}

export default function RoomChat({ messages, currentUserId, onSendMessage }: RoomChatProps) {
  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendMessage(text.trim());
    setText('');
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-3xl border border-cozy-rose/25 shadow-cozy overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 bg-cozy-cream/60 border-b border-cozy-cream-dark flex items-center justify-between">
        <span className="text-xs font-bold text-cozy-dark flex items-center gap-1.5">
          <MessageCircle className="w-3.5 h-3.5 text-cozy-rose" /> Private In-Room Chat
        </span>
        <span className="text-[10px] text-cozy-dark-muted font-medium">1v1 Encrypted</span>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-3 overflow-y-auto space-y-2.5 min-h-[160px] max-h-[260px]">
        {messages.length === 0 ? (
          <div className="text-center text-xs text-cozy-dark-muted py-6">
            Say hello to your partner! Send sweet words or playful banter ♡
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderId === currentUserId;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-2xl text-xs leading-relaxed ${
                    isMe
                      ? 'bg-gradient-to-r from-cozy-rose to-cozy-lavender text-white shadow-xs rounded-tr-xs'
                      : 'bg-cozy-cream text-cozy-dark border border-cozy-cream-dark shadow-xs rounded-tl-xs'
                  }`}
                >
                  {msg.message}
                </div>
                <span className="text-[9px] text-gray-400 mt-0.5 px-1">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Emojis & Input Form */}
      <div className="p-2.5 bg-gray-50/70 border-t border-gray-100 flex flex-col gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {['💖', '🥺', '🎉', '☕', '✨', '🌸', '🤗'].map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => onSendMessage(emoji)}
              className="text-base px-2 py-0.5 rounded-lg bg-white border border-gray-200 hover:bg-cozy-rose-light/50 transition-colors shadow-2xs"
            >
              {emoji}
            </button>
          ))}
        </div>

        <form onSubmit={handleSend} className="flex items-center gap-1.5">
          <input
            type="text"
            placeholder="Type a sweet message..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl border border-cozy-rose/25 text-xs text-cozy-dark bg-white focus:outline-none focus:ring-1 focus:ring-cozy-rose/50"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="p-2 rounded-xl bg-cozy-dark text-white hover:bg-cozy-dark-muted transition-colors disabled:opacity-40"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
