// Agency ULTIMATE Features - More Innovative Components
import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import {
    Mic, MicOff, MapPin, Calendar, MessageSquare, Send, Bot,
    GripVertical, Cloud, Sun, CloudRain, Wind, Search, StickyNote,
    FileText, CheckSquare, Keyboard, Grid3X3, GitBranch, Sparkles,
    Volume2, VolumeX, X, ChevronRight, ChevronDown, Plus, Minus,
    Clock, AlertTriangle, CheckCircle, Settings, Download, Share2,
    Moon, Palette, Layers, Zap, Target, TrendingUp, BarChart3,
    Eye, EyeOff, Maximize2, Minimize2, RefreshCw, Filter, ArrowRight,
    Play, Pause, Square, Circle, Star, Heart, Bookmark, Tag, Hash,
    Bell, BellOff, Mail, Phone, Video, Users, User, Building2
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ========== VOICE COMMAND ASSISTANT ==========
interface VoiceCommandProps {
    onCommand?: (command: string, action: string) => void;
    isOpen: boolean;
    onClose: () => void;
}

export function VoiceCommandAssistant({ onCommand, isOpen, onClose }: VoiceCommandProps) {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [feedback, setFeedback] = useState('');
    const [waveform, setWaveform] = useState<number[]>(Array(20).fill(5));

    useEffect(() => {
        if (isListening) {
            const interval = setInterval(() => {
                setWaveform(Array(20).fill(0).map(() => Math.random() * 40 + 5));
            }, 100);
            return () => clearInterval(interval);
        } else {
            setWaveform(Array(20).fill(5));
        }
    }, [isListening]);

    const commands = [
        { phrase: 'tạo báo cáo mới', action: 'create_report', response: 'Đang mở form tạo báo cáo mới...' },
        { phrase: 'xem nhiệm vụ', action: 'view_tasks', response: 'Đang chuyển đến trang nhiệm vụ...' },
        { phrase: 'thống kê hôm nay', action: 'today_stats', response: 'Hiển thị thống kê hôm nay...' },
        { phrase: 'tìm kiếm', action: 'search', response: 'Đang mở tìm kiếm...' },
        { phrase: 'đội ngũ', action: 'team', response: 'Đang chuyển đến trang đội ngũ...' },
    ];

    const handleListen = () => {
        if (!isListening) {
            setIsListening(true);
            setTranscript('');
            setFeedback('Đang lắng nghe...');

            // Simulate voice recognition
            setTimeout(() => {
                const randomCommand = commands[Math.floor(Math.random() * commands.length)];
                setTranscript(randomCommand.phrase);
                setFeedback(randomCommand.response);
                onCommand?.(randomCommand.phrase, randomCommand.action);
                setIsListening(false);
            }, 2500);
        } else {
            setIsListening(false);
            setFeedback('Đã dừng lắng nghe');
        }
    };

    if (!isOpen) return null;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xl"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.8, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.8, y: 50 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-lg mx-4"
            >
                {/* Voice visualization */}
                <div className="text-center">
                    <motion.button
                        onClick={handleListen}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        className={cn(
                            "w-32 h-32 rounded-full flex items-center justify-center transition-all mx-auto mb-8",
                            isListening
                                ? "bg-gradient-to-br from-red-500 to-pink-600 shadow-2xl shadow-red-500/50"
                                : "bg-gradient-to-br from-cyan-500 to-blue-600 shadow-2xl shadow-cyan-500/50"
                        )}
                    >
                        {isListening ? (
                            <MicOff className="w-12 h-12 text-white" />
                        ) : (
                            <Mic className="w-12 h-12 text-white" />
                        )}
                    </motion.button>

                    {/* Waveform */}
                    <div className="flex items-center justify-center gap-1 h-16 mb-6">
                        {waveform.map((height, i) => (
                            <motion.div
                                key={i}
                                animate={{ height }}
                                className={cn(
                                    "w-1.5 rounded-full",
                                    isListening ? "bg-gradient-to-t from-cyan-500 to-purple-500" : "bg-white/20"
                                )}
                            />
                        ))}
                    </div>

                    {/* Status */}
                    <p className="text-white/60 text-lg mb-2">{feedback || 'Nhấn để bắt đầu nói'}</p>
                    {transcript && (
                        <motion.p
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-2xl font-bold text-white"
                        >
                            "{transcript}"
                        </motion.p>
                    )}

                    {/* Quick commands */}
                    <div className="mt-8">
                        <p className="text-white/40 text-sm mb-3">Lệnh nhanh:</p>
                        <div className="flex flex-wrap justify-center gap-2">
                            {commands.map((cmd) => (
                                <button
                                    key={cmd.action}
                                    onClick={() => {
                                        setTranscript(cmd.phrase);
                                        setFeedback(cmd.response);
                                        onCommand?.(cmd.phrase, cmd.action);
                                    }}
                                    className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-full text-white/70 text-sm transition-colors"
                                >
                                    "{cmd.phrase}"
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute -top-12 right-0 text-white/50 hover:text-white"
                >
                    <X className="w-8 h-8" />
                </button>
            </motion.div>
        </motion.div>
    );
}

// ========== INTERACTIVE MAP ==========
interface MapTask {
    id: string;
    title: string;
    lat: number;
    lng: number;
    status: 'pending' | 'in_progress' | 'resolved';
    priority: 'low' | 'medium' | 'high' | 'critical';
}

export function InteractiveTaskMap({ tasks, onTaskClick }: { tasks?: MapTask[]; onTaskClick?: (task: MapTask) => void }) {
    const [selectedTask, setSelectedTask] = useState<MapTask | null>(null);
    const [viewMode, setViewMode] = useState<'map' | 'satellite'>('map');

    const defaultTasks: MapTask[] = [
        { id: '1', title: 'Sửa đường Nguyễn Huệ', lat: 10.7769, lng: 106.7009, status: 'in_progress', priority: 'high' },
        { id: '2', title: 'Đèn đường Lê Lợi', lat: 10.7731, lng: 106.7030, status: 'pending', priority: 'critical' },
        { id: '3', title: 'Cây đổ Quận 3', lat: 10.7803, lng: 106.6916, status: 'resolved', priority: 'medium' },
        { id: '4', title: 'Ngập nước Thủ Đức', lat: 10.8541, lng: 106.7540, status: 'pending', priority: 'critical' },
    ];

    const displayTasks = tasks || defaultTasks;

    const statusColors = {
        pending: '#f97316',
        in_progress: '#8b5cf6',
        resolved: '#22c55e'
    };

    return (
        <div className="bg-slate-900 rounded-2xl overflow-hidden border border-cyan-500/20">
            {/* Map Header */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <h3 className="font-bold text-white flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-cyan-400" />
                    Bản đồ nhiệm vụ
                    <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-400 text-xs rounded-lg">
                        {displayTasks.length} vị trí
                    </span>
                </h3>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setViewMode('map')}
                        className={cn(
                            "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                            viewMode === 'map' ? "bg-cyan-500 text-white" : "bg-white/10 text-white/60"
                        )}
                    >
                        Bản đồ
                    </button>
                    <button
                        onClick={() => setViewMode('satellite')}
                        className={cn(
                            "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                            viewMode === 'satellite' ? "bg-cyan-500 text-white" : "bg-white/10 text-white/60"
                        )}
                    >
                        Vệ tinh
                    </button>
                </div>
            </div>

            {/* Map Container */}
            <div className="relative h-[400px] bg-gradient-to-br from-slate-800 to-slate-900">
                {/* Simulated map with dots */}
                <div className="absolute inset-0 opacity-30">
                    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(34,211,238,0.3)" strokeWidth="0.5" />
                            </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#grid)" />
                    </svg>
                </div>

                {/* Task markers */}
                {displayTasks.map((task, index) => (
                    <motion.div
                        key={task.id}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className="absolute cursor-pointer"
                        style={{
                            left: `${20 + (index * 20)}%`,
                            top: `${30 + (index % 3) * 20}%`,
                        }}
                        onClick={() => {
                            setSelectedTask(task);
                            onTaskClick?.(task);
                        }}
                    >
                        <motion.div
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="relative"
                        >
                            {/* Pulse ring */}
                            <div
                                className="absolute -inset-2 rounded-full animate-ping opacity-30"
                                style={{ backgroundColor: statusColors[task.status] }}
                            />
                            {/* Marker */}
                            <div
                                className="w-8 h-8 rounded-full flex items-center justify-center shadow-lg"
                                style={{
                                    backgroundColor: statusColors[task.status],
                                    boxShadow: `0 0 20px ${statusColors[task.status]}80`
                                }}
                            >
                                <MapPin className="w-4 h-4 text-white" />
                            </div>
                        </motion.div>
                    </motion.div>
                ))}

                {/* Selected task popup */}
                <AnimatePresence>
                    {selectedTask && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            className="absolute bottom-4 left-4 right-4 bg-slate-800/95 backdrop-blur-xl rounded-xl p-4 border border-white/10"
                        >
                            <div className="flex items-start justify-between">
                                <div>
                                    <h4 className="font-bold text-white">{selectedTask.title}</h4>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className={cn(
                                            "px-2 py-0.5 rounded text-xs font-semibold",
                                            selectedTask.status === 'pending' ? "bg-orange-500/20 text-orange-400" :
                                                selectedTask.status === 'in_progress' ? "bg-purple-500/20 text-purple-400" :
                                                    "bg-green-500/20 text-green-400"
                                        )}>
                                            {selectedTask.status === 'pending' ? 'Chờ xử lý' :
                                                selectedTask.status === 'in_progress' ? 'Đang xử lý' : 'Hoàn thành'}
                                        </span>
                                        <span className={cn(
                                            "px-2 py-0.5 rounded text-xs font-semibold",
                                            selectedTask.priority === 'critical' ? "bg-red-500/20 text-red-400" :
                                                selectedTask.priority === 'high' ? "bg-orange-500/20 text-orange-400" :
                                                    "bg-yellow-500/20 text-yellow-400"
                                        )}>
                                            {selectedTask.priority === 'critical' ? 'Khẩn cấp' :
                                                selectedTask.priority === 'high' ? 'Cao' : 'Trung bình'}
                                        </span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSelectedTask(null)}
                                    className="text-white/50 hover:text-white"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <div className="flex gap-2 mt-3">
                                <button className="flex-1 px-3 py-2 bg-cyan-500 hover:bg-cyan-600 text-white text-sm font-semibold rounded-lg transition-colors">
                                    Xem chi tiết
                                </button>
                                <button className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold rounded-lg transition-colors">
                                    Chỉ đường
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Legend */}
            <div className="p-3 border-t border-white/10 flex items-center justify-center gap-6">
                {[
                    { status: 'pending', label: 'Chờ xử lý', color: '#f97316' },
                    { status: 'in_progress', label: 'Đang xử lý', color: '#8b5cf6' },
                    { status: 'resolved', label: 'Hoàn thành', color: '#22c55e' },
                ].map((item) => (
                    <div key={item.status} className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-xs text-white/60">{item.label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ========== CALENDAR VIEW ==========
interface CalendarEvent {
    id: string;
    title: string;
    date: Date;
    type: 'task' | 'meeting' | 'deadline';
    color: string;
}

export function CalendarView({ events }: { events?: CalendarEvent[] }) {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

    const defaultEvents: CalendarEvent[] = [
        { id: '1', title: 'Deadline sửa đường', date: new Date(2026, 0, 6), type: 'deadline', color: '#ef4444' },
        { id: '2', title: 'Họp đội ngũ', date: new Date(2026, 0, 8), type: 'meeting', color: '#8b5cf6' },
        { id: '3', title: 'Kiểm tra tiến độ', date: new Date(2026, 0, 10), type: 'task', color: '#22c55e' },
    ];

    const displayEvents = events || defaultEvents;

    const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const blanks = Array.from({ length: firstDayOfMonth }, (_, i) => i);

    const monthNames = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
        'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];

    const getEventsForDay = (day: number) => {
        return displayEvents.filter(e => {
            const eventDate = new Date(e.date);
            return eventDate.getDate() === day &&
                eventDate.getMonth() === currentMonth.getMonth() &&
                eventDate.getFullYear() === currentMonth.getFullYear();
        });
    };

    return (
        <div className="bg-slate-900 rounded-2xl overflow-hidden border border-cyan-500/20">
            {/* Calendar Header */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <h3 className="font-bold text-white flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-cyan-400" />
                    Lịch công việc
                </h3>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white/60"
                    >
                        <ChevronDown className="w-4 h-4 rotate-90" />
                    </button>
                    <span className="text-white font-semibold min-w-[120px] text-center">
                        {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                    </span>
                    <button
                        onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white/60"
                    >
                        <ChevronDown className="w-4 h-4 -rotate-90" />
                    </button>
                </div>
            </div>

            {/* Calendar Grid */}
            <div className="p-4">
                {/* Day headers */}
                <div className="grid grid-cols-7 gap-1 mb-2">
                    {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map((day) => (
                        <div key={day} className="text-center text-white/40 text-xs font-semibold py-2">
                            {day}
                        </div>
                    ))}
                </div>

                {/* Days grid */}
                <div className="grid grid-cols-7 gap-1">
                    {blanks.map((_, i) => (
                        <div key={`blank-${i}`} className="aspect-square" />
                    ))}
                    {days.map((day) => {
                        const dayEvents = getEventsForDay(day);
                        const isToday = new Date().getDate() === day &&
                            new Date().getMonth() === currentMonth.getMonth() &&
                            new Date().getFullYear() === currentMonth.getFullYear();

                        return (
                            <motion.button
                                key={day}
                                whileHover={{ scale: 1.1 }}
                                onClick={() => setSelectedDate(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day))}
                                className={cn(
                                    "aspect-square rounded-lg flex flex-col items-center justify-center relative transition-all",
                                    isToday
                                        ? "bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/30"
                                        : "hover:bg-white/10 text-white/70"
                                )}
                            >
                                <span className="text-sm font-semibold">{day}</span>
                                {dayEvents.length > 0 && (
                                    <div className="flex gap-0.5 mt-0.5">
                                        {dayEvents.slice(0, 3).map((e) => (
                                            <div
                                                key={e.id}
                                                className="w-1.5 h-1.5 rounded-full"
                                                style={{ backgroundColor: e.color }}
                                            />
                                        ))}
                                    </div>
                                )}
                            </motion.button>
                        );
                    })}
                </div>
            </div>

            {/* Upcoming events */}
            <div className="p-4 border-t border-white/10">
                <h4 className="text-white/60 text-sm font-semibold mb-3">Sự kiện sắp tới</h4>
                <div className="space-y-2">
                    {displayEvents.slice(0, 3).map((event) => (
                        <div key={event.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: event.color }} />
                            <div className="flex-1">
                                <p className="text-white text-sm font-medium">{event.title}</p>
                                <p className="text-white/40 text-xs">{event.date.toLocaleDateString('vi-VN')}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

// ========== AI CHATBOT ==========
interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

export function AIChatbot({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const [messages, setMessages] = useState<ChatMessage[]>([
        { id: '1', role: 'assistant', content: 'Xin chào! Tôi là AI trợ lý của Agency Portal. Tôi có thể giúp gì cho bạn?', timestamp: new Date() }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = () => {
        if (!input.trim()) return;

        const userMessage: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            content: input,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsTyping(true);

        // Simulate AI response
        setTimeout(() => {
            const responses = [
                'Tôi đã kiểm tra dữ liệu. Hiện có 14 nhiệm vụ đang chờ xử lý.',
                'Đội ngũ của bạn đang hoạt động rất hiệu quả! Tỷ lệ hoàn thành đạt 85%.',
                'Có 3 nhiệm vụ khẩn cấp cần xử lý trong 24h tới.',
                'Tôi có thể giúp bạn tạo báo cáo, phân tích dữ liệu, hoặc tìm kiếm thông tin.',
                'Theo phân tích AI, khu vực Quận 1 có xu hướng tăng báo cáo trong tuần này.',
            ];

            const aiResponse: ChatMessage = {
                id: Date.now().toString(),
                role: 'assistant',
                content: responses[Math.floor(Math.random() * responses.length)],
                timestamp: new Date()
            };

            setMessages(prev => [...prev, aiResponse]);
            setIsTyping(false);
        }, 1500);
    };

    if (!isOpen) return null;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-24 right-6 w-96 h-[500px] bg-slate-900 rounded-2xl shadow-2xl border border-cyan-500/20 flex flex-col overflow-hidden z-50"
        >
            {/* Header */}
            <div className="p-4 border-b border-white/10 bg-gradient-to-r from-cyan-500/10 to-purple-500/10">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center">
                            <Bot className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h3 className="font-bold text-white">AI Assistant</h3>
                            <p className="text-xs text-cyan-400">Trực tuyến</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-white/50 hover:text-white">
                        <X className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => (
                    <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={cn(
                            "flex",
                            msg.role === 'user' ? "justify-end" : "justify-start"
                        )}
                    >
                        <div className={cn(
                            "max-w-[80%] rounded-2xl px-4 py-3",
                            msg.role === 'user'
                                ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white"
                                : "bg-white/10 text-white"
                        )}>
                            <p className="text-sm">{msg.content}</p>
                        </div>
                    </motion.div>
                ))}
                {isTyping && (
                    <div className="flex gap-1 px-4">
                        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} className="w-2 h-2 rounded-full bg-cyan-500" />
                        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }} className="w-2 h-2 rounded-full bg-cyan-500" />
                        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }} className="w-2 h-2 rounded-full bg-cyan-500" />
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-white/10">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Nhập tin nhắn..."
                        className="flex-1 bg-white/10 rounded-xl px-4 py-3 text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-cyan-500/50"
                    />
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleSend}
                        className="px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl text-white"
                    >
                        <Send className="w-5 h-5" />
                    </motion.button>
                </div>
            </div>
        </motion.div>
    );
}

// ========== WEATHER WIDGET ==========
export function WeatherWidget() {
    const [weather, setWeather] = useState({
        temp: 32,
        condition: 'sunny',
        humidity: 75,
        wind: 12,
        forecast: [
            { day: 'T2', temp: 31, icon: 'sunny' },
            { day: 'T3', temp: 29, icon: 'cloudy' },
            { day: 'T4', temp: 28, icon: 'rainy' },
            { day: 'T5', temp: 30, icon: 'sunny' },
        ]
    });

    const getWeatherIcon = (condition: string) => {
        switch (condition) {
            case 'sunny': return <Sun className="w-8 h-8 text-yellow-400" />;
            case 'cloudy': return <Cloud className="w-8 h-8 text-slate-400" />;
            case 'rainy': return <CloudRain className="w-8 h-8 text-blue-400" />;
            default: return <Sun className="w-8 h-8 text-yellow-400" />;
        }
    };

    return (
        <div className="bg-gradient-to-br from-sky-500/20 to-blue-600/20 rounded-2xl p-4 border border-sky-500/20">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <p className="text-white/60 text-sm">TP. Hồ Chí Minh</p>
                    <div className="flex items-end gap-2">
                        <span className="text-4xl font-black text-white">{weather.temp}°</span>
                        {getWeatherIcon(weather.condition)}
                    </div>
                </div>
                <div className="text-right text-sm">
                    <p className="text-white/60 flex items-center gap-1"><Cloud className="w-4 h-4" /> {weather.humidity}%</p>
                    <p className="text-white/60 flex items-center gap-1"><Wind className="w-4 h-4" /> {weather.wind} km/h</p>
                </div>
            </div>
            <div className="flex justify-between">
                {weather.forecast.map((day) => (
                    <div key={day.day} className="text-center">
                        <p className="text-white/40 text-xs">{day.day}</p>
                        {getWeatherIcon(day.icon)}
                        <p className="text-white text-sm font-semibold">{day.temp}°</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ========== QUICK NOTES ==========
interface Note {
    id: string;
    content: string;
    color: string;
    createdAt: Date;
}

export function QuickNotes() {
    const [notes, setNotes] = useState<Note[]>([
        { id: '1', content: 'Họp team lúc 14:00', color: '#fbbf24', createdAt: new Date() },
        { id: '2', content: 'Kiểm tra tiến độ Q1', color: '#22d3ee', createdAt: new Date() },
    ]);
    const [newNote, setNewNote] = useState('');

    const colors = ['#fbbf24', '#22d3ee', '#a855f7', '#22c55e', '#f87171'];

    const addNote = () => {
        if (!newNote.trim()) return;
        const note: Note = {
            id: Date.now().toString(),
            content: newNote,
            color: colors[Math.floor(Math.random() * colors.length)],
            createdAt: new Date()
        };
        setNotes(prev => [...prev, note]);
        setNewNote('');
    };

    const deleteNote = (id: string) => {
        setNotes(prev => prev.filter(n => n.id !== id));
    };

    return (
        <div className="bg-slate-900 rounded-2xl overflow-hidden border border-cyan-500/20">
            <div className="p-4 border-b border-white/10">
                <h3 className="font-bold text-white flex items-center gap-2">
                    <StickyNote className="w-5 h-5 text-yellow-400" />
                    Ghi chú nhanh
                </h3>
            </div>
            <div className="p-4 space-y-3">
                {notes.map((note) => (
                    <motion.div
                        key={note.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        className="relative p-3 rounded-lg group"
                        style={{ backgroundColor: `${note.color}20`, borderLeft: `3px solid ${note.color}` }}
                    >
                        <p className="text-white text-sm pr-6">{note.content}</p>
                        <button
                            onClick={() => deleteNote(note.id)}
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-white/50 hover:text-white transition-opacity"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </motion.div>
                ))}
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addNote()}
                        placeholder="Thêm ghi chú..."
                        className="flex-1 bg-white/5 rounded-lg px-3 py-2 text-white placeholder-white/40 outline-none text-sm"
                    />
                    <button
                        onClick={addNote}
                        className="px-3 py-2 bg-cyan-500 hover:bg-cyan-600 rounded-lg text-white transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}

// ========== KEYBOARD SHORTCUTS MODAL ==========
export function KeyboardShortcuts({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const shortcuts = [
        { keys: ['⌘', 'K'], description: 'Mở Command Palette' },
        { keys: ['⌘', 'N'], description: 'Tạo báo cáo mới' },
        { keys: ['⌘', 'F'], description: 'Tìm kiếm' },
        { keys: ['⌘', 'D'], description: 'Về Dashboard' },
        { keys: ['⌘', 'T'], description: 'Xem nhiệm vụ' },
        { keys: ['⌘', 'M'], description: 'Xem đội ngũ' },
        { keys: ['⌘', 'A'], description: 'Analytics' },
        { keys: ['⌘', 'V'], description: 'Voice command' },
        { keys: ['Esc'], description: 'Đóng modal' },
    ];

    if (!isOpen) return null;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xl"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md bg-slate-900 rounded-2xl border border-cyan-500/20 overflow-hidden"
            >
                <div className="p-4 border-b border-white/10 flex items-center justify-between">
                    <h3 className="font-bold text-white flex items-center gap-2">
                        <Keyboard className="w-5 h-5 text-cyan-400" />
                        Phím tắt
                    </h3>
                    <button onClick={onClose} className="text-white/50 hover:text-white">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <div className="p-4 space-y-2">
                    {shortcuts.map((shortcut, i) => (
                        <div key={i} className="flex items-center justify-between py-2">
                            <span className="text-white/70 text-sm">{shortcut.description}</span>
                            <div className="flex gap-1">
                                {shortcut.keys.map((key, j) => (
                                    <kbd
                                        key={j}
                                        className="px-2 py-1 bg-white/10 rounded text-white/80 text-xs font-mono"
                                    >
                                        {key}
                                    </kbd>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </motion.div>
        </motion.div>
    );
}

// ========== THEME TOGGLE ==========
export function ThemeToggle({ theme, onChange }: { theme: 'dark' | 'light' | 'system'; onChange: (theme: 'dark' | 'light' | 'system') => void }) {
    return (
        <div className="flex items-center gap-1 p-1 bg-white/5 rounded-xl">
            {[
                { value: 'light', icon: <Sun className="w-4 h-4" /> },
                { value: 'dark', icon: <Moon className="w-4 h-4" /> },
                { value: 'system', icon: <Settings className="w-4 h-4" /> },
            ].map((option) => (
                <button
                    key={option.value}
                    onClick={() => onChange(option.value as 'dark' | 'light' | 'system')}
                    className={cn(
                        "p-2 rounded-lg transition-all",
                        theme === option.value
                            ? "bg-cyan-500 text-white"
                            : "text-white/50 hover:text-white hover:bg-white/10"
                    )}
                >
                    {option.icon}
                </button>
            ))}
        </div>
    );
}
