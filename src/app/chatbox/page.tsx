'use client';

import ChatMessageComponent from '@/components/chat/ChatMessage';
import HeaderVertical from '@/components/layout/HeaderVertical';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { ChatMessage } from '@/types/chat';
import { LoaderIcon, MoreVertical, Send, X, User, Phone, Mail, MapPin } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';

// --- CONFIG TỪ CODE LOGIC ---
const API_URL = "https://api.omewa.vn";
const WS_URL = "wss://api.omewa.vn/ws";
const API_KEY = "keynhakhoa";
const STORAGE_KEY = "chat_user_info";
const CONVO_ID_KEY = "chat_conversation_id";

type UserInfo = {
  name: string;
  email: string;
  address: string;
  phone: string;
};

function ChatboxContent() {
  // --- STATE LOGIC ---
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [formData, setFormData] = useState<UserInfo>({ name: "", email: "", address: "", phone: "" });
  const [realConversationId, setRealConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isWaitingForResponse, setIsWaitingForResponse] = useState(false);
  const [isHeaderOpen, setIsHeaderOpen] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const chatInputRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const userScrolledUpRef = useRef(false);

  // --- INITIAL LOAD ---
  useEffect(() => {
    const savedInfo = localStorage.getItem(STORAGE_KEY);
    const savedConvoId = localStorage.getItem(CONVO_ID_KEY);
    if (savedInfo) {
      const parsed = JSON.parse(savedInfo);
      setUserInfo(parsed);
      setFormData(parsed);
    }
    if (savedConvoId) setRealConversationId(savedConvoId);
    
    setMessages([{
      id: 'welcome',
      role: 'assistant',
      content: 'Xin chào! Tôi có thể giúp gì cho bạn hôm nay? 👋',
      timestamp: new Date()
    }]);
  }, []);

  // --- WEBSOCKET CONNECTION (STAFF REPLIES) ---
  useEffect(() => {
    if (!realConversationId) return;

    const wsUrl = `${WS_URL}/staff-messages/${realConversationId}?api_key=${API_KEY}`;
    const ws = new WebSocket(wsUrl);
    socketRef.current = ws;

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (!data.is_staff_reply) return;

        setMessages((prev) => {
          const isDuplicate = prev.some((m) => m.id === data.id);
          if (isDuplicate) return prev;

          return [
            ...prev,
            {
              id: data.id || Date.now().toString(),
              role: 'assistant',
              content: data.content,
              timestamp: new Date(),
              staffName: data.staff_name // Truyền tên nhân viên vào component
            },
          ];
        });
      } catch (err) {
        console.error("Lỗi WebSocket:", err);
      }
    };

    return () => ws.close();
  }, [realConversationId]);

  // --- AUTO SCROLL ---
  useEffect(() => {
    if (!userScrolledUpRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isStreaming]);

  // --- HANDLERS ---
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      setError("Vui lòng nhập Họ tên và Số điện thoại");
      return;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
    setUserInfo(formData);
    setError(null);
  };

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(CONVO_ID_KEY);
    setUserInfo(null);
    setRealConversationId(null);
    setMessages([{ id: '1', role: 'assistant', content: "Xin chào 👋", timestamp: new Date() }]);
  };

  const handleSendMessage = async () => {
    if (!messageInput.trim() || isStreaming || !userInfo) return;

    const userText = messageInput.trim();
    setMessageInput('');
    setError(null);

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: userText,
      timestamp: new Date()
    };

    const botMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, userMsg, {
      id: botMsgId,
      role: 'assistant',
      content: '',
      timestamp: new Date()
    }]);

    setIsStreaming(true);
    let fullBotContent = "";

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": API_KEY,
        },
        body: JSON.stringify({
          message: userText,
          anonymous_id: userInfo.phone,
          ...userInfo
        }),
      });

      // Capture Conversation ID from Header
      const headerConvoId = response.headers.get("x-conversation-id") || response.headers.get("X-Conversation-Id");
      if (headerConvoId && !realConversationId) {
        setRealConversationId(headerConvoId);
        localStorage.setItem(CONVO_ID_KEY, headerConvoId);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error("Không thể đọc stream");

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");

        for (let line of lines) {
          const cleanLine = line.replace(/^data:\s*/, "").trim();
          if (!cleanLine) continue;

          try {
            const json = JSON.parse(cleanLine);
            
            // Capture ID from JSON if header failed
            if (json.conversation_id && !realConversationId) {
              setRealConversationId(String(json.conversation_id));
              localStorage.setItem(CONVO_ID_KEY, String(json.conversation_id));
            }

            if (json.token || json.answer || json.full_response) {
              const newToken = json.token || json.answer || json.full_response;
              if (json.token) fullBotContent += newToken;
              else fullBotContent = newToken;

              setMessages(prev => prev.map(m => 
                m.id === botMsgId ? { ...m, content: fullBotContent } : m
              ));
            }
          } catch (e) {
            // Chunk không hoàn chỉnh, bỏ qua
          }
        }
      }
    } catch (err) {
      setError("Có lỗi xảy ra khi kết nối máy chủ.");
      setMessages(prev => prev.map(m => 
        m.id === botMsgId ? { ...m, content: "❌ Lỗi kết nối máy chủ." } : m
      ));
    } finally {
      setIsStreaming(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // --- RENDER ---
  return (
    <div className='flex h-screen w-full bg-[#fcfcfc]'>
      <HeaderVertical
        isOpen={isHeaderOpen}
        className={`h-screen transition-all duration-300 ${isHeaderOpen ? 'w-80' : ''}`}
        setIsOpen={setIsHeaderOpen}
      />

      <div className={cn(
        "flex h-screen flex-1 flex-col pl-10 transition-all duration-300",
        isHeaderOpen ? 'w-[calc(100%-320px)]' : 'w-[calc(100%-86px)]'
      )}>
        
        {!userInfo ? (
          // LOGIN FORM UI (Dựa trên FE mẫu 1)
          <div className='mx-auto flex max-w-[500px] flex-1 flex-col items-center justify-center gap-8'>
            <div className='text-center'>
              <h1 className='bg-linear-to-r from-black via-cyan-500 to-emerald-400 bg-clip-text text-[32px] font-semibold text-transparent'>
                Bắt đầu trải nghiệm AI Health
              </h1>
              <p className='mt-2 text-gray-500 text-sm'>Vui lòng để lại thông tin để chúng tôi hỗ trợ bạn tốt nhất</p>
            </div>

            <form onSubmit={handleFormSubmit} className='w-full space-y-4 rounded-2xl border border-gray-100 bg-white p-8 shadow-xl shadow-gray-100/50'>
               <div className="space-y-2">
                  <label className="text-xs font-semibold text-gray-600 flex items-center gap-2">
                    <User size={14}/> HỌ VÀ TÊN *
                  </label>
                  <input 
                    className="w-full rounded-lg border border-gray-200 px-4 py-2.5 outline-none focus:border-primary/50"
                    placeholder="Ví dụ: Nguyễn Văn A"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
               </div>
               <div className="space-y-2">
                  <label className="text-xs font-semibold text-gray-600 flex items-center gap-2">
                    <Phone size={14}/> SỐ ĐIỆN THOẠI *
                  </label>
                  <input 
                    className="w-full rounded-lg border border-gray-200 px-4 py-2.5 outline-none focus:border-primary/50"
                    placeholder="09xxx..."
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                  />
               </div>
               {error && <p className="text-xs text-red-500">{error}</p>}
               <Button type="submit" className="w-full bg-[#4fd1c7] hover:bg-[#3bc4ba] py-6 text-white text-base rounded-xl transition-all">
                  Bắt đầu Chat →
               </Button>
            </form>
          </div>
        ) : (
          // CHAT INTERFACE
          <div className='mx-auto flex h-full w-full flex-1 flex-col overflow-hidden'>
            {/* Header chat */}
            <div className='sticky top-0 z-10 flex items-center justify-between border-b border-[#e5e5e5] bg-[#fcfcfc] px-0 py-6'>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-gray-700">Đang trò chuyện: {userInfo.name}</span>
                <span className="text-[10px] text-gray-400">ID: {realConversationId || 'Đang khởi tạo...'}</span>
              </div>
              <Button
                variant='outline'
                className='flex items-center gap-2 rounded-[12px] border border-red-100 bg-red-50/50 px-5 py-2 text-sm font-medium text-red-600 hover:bg-red-50'
                onClick={handleLogout}
              >
                <X className='h-4 w-4' />
                Kết thúc phiên
              </Button>
            </div>

            {/* Messages Area */}
            <div
              className='flex-1 overflow-y-auto py-4 px-2 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-[3px] [&::-webkit-scrollbar-thumb]:bg-[rgba(79,209,199,0.3)]'
              ref={messagesContainerRef}
            >
              {messages.map((msg) => (
                <ChatMessageComponent
                  key={msg.id}
                  message={msg}
                  // Logic hiển thị staff name nếu có
                  isStreamingMessage={isStreaming && msg.id === messages[messages.length-1].id}
                />
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className='border-t border-[#e5e5e5] bg-[#fcfcfc] px-0 py-5'>
              <div className='relative mx-auto flex max-w-[800px] items-end gap-3 rounded-[12px] border border-[#e5e5e5] bg-white px-5 py-4 shadow-sm'>
                <Textarea
                  ref={chatInputRef}
                  className='max-h-[120px] min-h-6 flex-1 resize-none border-none bg-transparent text-base leading-6 shadow-none outline-none focus-visible:ring-0'
                  placeholder={isStreaming ? 'Đang phản hồi...' : 'Nhập câu hỏi của bạn...'}
                  value={messageInput}
                  onChange={e => setMessageInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isStreaming}
                  rows={1}
                />
                <div className='flex shrink-0 items-center gap-3'>
                  <span className={`text-xs text-[#999] ${messageInput.length > 1000 ? 'text-red-500' : ''}`}>
                    {messageInput.length}/1000
                  </span>
                  <Button
                    className='flex h-10 w-10 items-center justify-center rounded-[8px] border-none bg-[#4fd1c7] text-white hover:bg-[#3bc4ba] disabled:bg-gray-200'
                    onClick={handleSendMessage}
                    disabled={!messageInput.trim() || isStreaming}
                  >
                    {isStreaming ? <LoaderIcon className="animate-spin" /> : <Send className='h-5 w-5' />}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ChatboxPage() {
  return <ChatboxContent />;
}