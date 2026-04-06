import React from 'react';

const GlobalStyles = () => (
    <style>{`
        body { font-family: 'Inter', 'Noto Sans', 'Noto Sans Bengali', 'Noto Sans Devanagari', sans-serif; background-color: #f8fafc; color: #0f172a; margin: 0; padding: 0; }
        .slide-in { animation: slideIn 0.4s ease-out; }
        @keyframes slideIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .signature-font { font-family: 'Dancing Script', cursive; }
        .hero-pattern {
            background-image: radial-gradient(#4f46e5 0.5px, transparent 0.5px), radial-gradient(#4f46e5 0.5px, #ffffff 0.5px);
            background-size: 20px 20px;
            background-position: 0 0, 10px 10px;
            opacity: 0.1;
        }
        .ai-pulse { animation: pulse-blue 2s infinite; }
        @keyframes pulse-blue {
            0% { box-shadow: 0 0 0 0 rgba(79, 70, 229, 0.4); }
            70% { box-shadow: 0 0 0 10px rgba(79, 70, 229, 0); }
            100% { box-shadow: 0 0 0 0 rgba(79, 70, 229, 0); }
        }
    `}</style>
);

export default GlobalStyles;
