import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Mic, MicOff, Send, Bot, User, Sparkles, Zap, Volume2, VolumeX,
    MessageSquare, Globe, TrendingUp, AlertCircle, CheckCircle2, Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
    intent?: 'report' | 'query' | 'complaint' | 'suggestion';
}

// AI responses simulated for demo
const AI_RESPONSES: { [key: string]: string } = {
    default: 'Xin chào! Tôi là trợ lý AI của CitizenFix. Tôi có thể giúp bạn báo cáo sự cố, tra cứu trạng thái, hoặc đề xuất cải thiện cho thành phố.',
    report: 'Tôi đã ghi nhận báo cáo của bạn. Vui lòng cung cấp thêm địa chỉ cụ thể và tôi sẽ tự động tạo report với mức độ ưu tiên phù hợp.',
    status: 'Báo cáo #12345 của bạn đang được xử lý bởi Sở GTVT. Dự kiến thời gian hoàn thành: 3 ngày. Tôi sẽ thông báo ngay khi có cập nhật.',
    suggestion: 'Cảm ơn đề xuất của bạn! Tôi đã ghi nhận ý tưởng về việc lắp thêm đèn đường tại khu vực này. Đề xuất sẽ được gửi đến bộ phận quy hoạch.',
    emergency: '🚨 Đây là tình huống KHẨN CẤP! Tôi đang thông báo ngay cho đội ứng phó nhanh. Vui lòng giữ an toàn và đợi hỗ trợ.',
};

export default function VoiceAIAssistant() {
    const [isOpen, setIsOpen] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { id: '0', role: 'assistant', content: AI_RESPONSES.default, timestamp: new Date() }
    ]);
    const [inputText, setInputText] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Auto scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Simulate speech recognition
    const startListening = () => {
        setIsListening(true);
        // Simulate voice input after 2 seconds
        setTimeout(() => {
            setIsListening(false);
            const phrases = [
                'Ổ gà tại đường Nguyễn Huệ gần Vincom',
                'Trạng thái báo cáo của tôi như thế nào?',
                'Đề xuất lắp thêm camera an ninh tại công viên',
                'Có cháy tại tòa nhà 123 Lê Lợi!'
            ];
            const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
            setInputText(randomPhrase);
        }, 2000);
    };

    const sendMessage = async (text: string) => {
        if (!text.trim()) return;

        // Add user message
        const userMsg: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: text,
            timestamp: new Date()
        };
        setMessages(prev => [...prev, userMsg]);
        setInputText('');
        setIsTyping(true);

        // Determine intent and respond
        await new Promise(resolve => setTimeout(resolve, 1500));

        let response = AI_RESPONSES.default;
        let intent: Message['intent'] = undefined;

        if (text.includes('cháy') || text.includes('khẩn') || text.includes('nguy hiểm')) {
            response = AI_RESPONSES.emergency;
            intent = 'complaint';
        } else if (text.includes('ổ gà') || text.includes('ngập') || text.includes('hư hỏng')) {
            response = AI_RESPONSES.report;
            intent = 'report';
        } else if (text.includes('trạng thái') || text.includes('báo cáo') || text.includes('như thế nào')) {
            response = AI_RESPONSES.status;
            intent = 'query';
        } else if (text.includes('đề xuất') || text.includes('cải thiện') || text.includes('thêm')) {
            response = AI_RESPONSES.suggestion;
            intent = 'suggestion';
        }

        const aiMsg: Message = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: response,
            timestamp: new Date(),
            intent
        };
        setMessages(prev => [...prev, aiMsg]);
        setIsTyping(false);
    };

    return (
        <>
            {/* Floating Button */}
            <motion.button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-6 right-6 z-50 w-16 h-16 rounded-full bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 shadow-2xl shadow-purple-500/50 flex items-center justify-center text-white hover:scale-110 transition-transform"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
            >
                <div className="absolute inset-0 rounded-full bg-white/20 animate-ping" />
                <Bot className="w-7 h-7 relative z-10" />
            </motion.button>

            {/* Chat Panel */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 100, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 100, scale: 0.8 }}
                        className="fixed bottom-24 right-6 z-50 w-[420px] h-[600px] bg-slate-900 rounded-3xl shadow-2xl border border-slate-700 overflow-hidden flex flex-col"
                    >
                        {/* Header */}
                        <div className="p-4 bg-gradient-to-r from-violet-900/50 via-purple-900/50 to-indigo-900/50 border-b border-slate-700 flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg">
                                <Bot className="w-6 h-6 text-white" />
                            </div>
                            <div className="flex-1">
                                <h3 className="font-bold text-white flex items-center gap-2">
                                    CitizenFix AI <Sparkles className="w-4 h-4 text-yellow-400" />
                                </h3>
                                <p className="text-xs text-slate-400 flex items-center gap-1">
                                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                    Online • Hỗ trợ 24/7
                                </p>
                            </div>
                            <button
                                onClick={() => setIsSpeaking(!isSpeaking)}
                                className="p-2 hover:bg-white/10 rounded-xl transition-colors"
                            >
                                {isSpeaking ? <Volume2 className="w-5 h-5 text-white" /> : <VolumeX className="w-5 h-5 text-slate-400" />}
                            </button>
                        </div>

                        {/* Quick Actions */}
                        <div className="px-4 py-3 border-b border-slate-800 flex gap-2 overflow-x-auto">
                            {[
                                { label: '📍 Báo cáo sự cố', action: 'Tôi muốn báo cáo sự cố mới' },
                                { label: '📊 Tra cứu', action: 'Kiểm tra trạng thái báo cáo của tôi' },
                                { label: '💡 Đề xuất', action: 'Tôi có đề xuất cải thiện' },
                            ].map((item, i) => (
                                <button
                                    key={i}
                                    onClick={() => sendMessage(item.action)}
                                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs rounded-full whitespace-nowrap transition-colors"
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {messages.map((msg) => (
                                <motion.div
                                    key={msg.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={cn(
                                        "flex gap-3",
                                        msg.role === 'user' ? "flex-row-reverse" : ""
                                    )}
                                >
                                    <div className={cn(
                                        "w-8 h-8 rounded-xl flex items-center justify-center shrink-0",
                                        msg.role === 'user'
                                            ? "bg-blue-600"
                                            : "bg-gradient-to-br from-violet-500 to-purple-600"
                                    )}>
                                        {msg.role === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-white" />}
                                    </div>
                                    <div className={cn(
                                        "max-w-[80%] p-3 rounded-2xl text-sm",
                                        msg.role === 'user'
                                            ? "bg-blue-600 text-white rounded-tr-none"
                                            : "bg-slate-800 text-slate-200 rounded-tl-none"
                                    )}>
                                        {msg.content}
                                        {msg.intent && msg.role === 'assistant' && (
                                            <div className="mt-2 pt-2 border-t border-slate-700 flex items-center gap-1 text-xs text-slate-400">
                                                {msg.intent === 'report' && <><AlertCircle className="w-3 h-3" /> Đang tạo báo cáo...</>}
                                                {msg.intent === 'query' && <><CheckCircle2 className="w-3 h-3 text-green-400" /> Đã tra cứu</>}
                                                {msg.intent === 'suggestion' && <><TrendingUp className="w-3 h-3 text-blue-400" /> Đã ghi nhận</>}
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                            {isTyping && (
                                <div className="flex gap-3">
                                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                                        <Bot className="w-4 h-4 text-white" />
                                    </div>
                                    <div className="bg-slate-800 rounded-2xl rounded-tl-none p-3 flex items-center gap-1">
                                        <Loader2 className="w-4 h-4 text-purple-400 animate-spin" />
                                        <span className="text-sm text-slate-400">Đang suy nghĩ...</span>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <div className="p-4 border-t border-slate-700 bg-slate-900/50">
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={startListening}
                                    className={cn(
                                        "p-3 rounded-xl transition-all",
                                        isListening
                                            ? "bg-red-500 text-white animate-pulse"
                                            : "bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700"
                                    )}
                                >
                                    {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                                </button>
                                <input
                                    type="text"
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && sendMessage(inputText)}
                                    placeholder={isListening ? "Đang nghe..." : "Nhập tin nhắn..."}
                                    className="flex-1 bg-slate-800 text-white px-4 py-3 rounded-xl border border-slate-700 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none placeholder:text-slate-500"
                                />
                                <button
                                    onClick={() => sendMessage(inputText)}
                                    disabled={!inputText.trim()}
                                    className="p-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl disabled:opacity-50 hover:opacity-90 transition-opacity"
                                >
                                    <Send className="w-5 h-5" />
                                </button>
                            </div>
                            <p className="text-xs text-slate-500 text-center mt-2">
                                🎤 Nhấn mic để báo cáo bằng giọng nói
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
