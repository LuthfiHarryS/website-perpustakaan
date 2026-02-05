import React, { useState, useEffect, useRef } from 'react';

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  
  // STATE BARU: Untuk mengingat buku terakhir yang dibahas
  const [lastBookContext, setLastBookContext] = useState(""); 

  const [messages, setMessages] = useState([
    { text: "Halo! 👋 Saya Asisten Perpus (Online). Mau cari buku apa?", isBot: true }
  ]);
  
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); };
  useEffect(scrollToBottom, [messages, isTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { text: input, isBot: false };
    setMessages(prev => [...prev, userMsg]);
    const userInput = input;
    setInput("");
    setIsTyping(true);

    try {
        // KIRIM PESAN + KONTEKS BUKU TERAKHIR KE PHP
        const response = await fetch("/api-perpustakaan/chatbot.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
                message: userInput,
                context: lastBookContext // <-- INI KUNCINYA
            })
        });

        const data = await response.json();
        
        setIsTyping(false);
        setMessages(prev => [...prev, { text: data.reply, isBot: true }]);

        // JIKA PHP MENEMUKAN BUKU BARU, SIMPAN KE MEMORI REACT
        if (data.new_context) {
            setLastBookContext(data.new_context);
        }

    } catch (error) {
        setIsTyping(false);
        setMessages(prev => [...prev, { text: "Maaf, server sedang sibuk.", isBot: true }]);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col items-end">
      {isOpen && (
        <div className="bg-base-100 w-80 h-96 shadow-2xl rounded-2xl mb-4 border border-base-300 flex flex-col overflow-hidden animate-fade-in">
          <div className="bg-indigo-600 p-3 text-white flex justify-between items-center shadow-md">
            <span className="font-bold flex items-center gap-2">🤖 Asisten (Online)</span>
            <button onClick={() => setIsOpen(false)} className="btn btn-xs btn-circle btn-ghost text-white">✕</button>
          </div>
          <div className="flex-1 p-3 overflow-y-auto bg-gray-100">
            {messages.map((msg, idx) => (
                <div key={idx} className={`chat ${msg.isBot ? 'chat-start' : 'chat-end'}`}>
                    <div className={`chat-bubble text-sm shadow-sm ${msg.isBot ? 'bg-white text-black' : 'bg-indigo-600 text-white'}`}>{msg.text}</div>
                </div>
            ))}
            {isTyping && <div className="chat chat-start"><div className="chat-bubble bg-white text-gray-400 text-xs italic">Sedang mengetik...</div></div>}
            <div ref={messagesEndRef} />
          </div>
          <form onSubmit={handleSend} className="p-2 bg-white border-t flex gap-2">
            <input type="text" className="input input-bordered input-sm w-full bg-gray-50 text-black" placeholder="Tanya stok / judul..." value={input} onChange={(e) => setInput(e.target.value)} disabled={isTyping}/>
            <button type="submit" className="btn btn-sm bg-indigo-600 border-none text-white hover:bg-indigo-700" disabled={isTyping}>➤</button>
          </form>
        </div>
      )}
      <button onClick={() => setIsOpen(!isOpen)} className="btn btn-circle btn-lg bg-indigo-600 hover:bg-indigo-700 border-none text-white shadow-xl hover:scale-110 transition-transform border-4 border-white">
        {isOpen ? <span className="text-2xl font-bold">✕</span> : <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8"><path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.159 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" /></svg>}
      </button>
    </div>
  );
};

export default ChatBot;