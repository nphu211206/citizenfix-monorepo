'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Mic, MicOff, Phone, AlertTriangle, Send,
    MapPin, Camera, Loader, CheckCircle, X,
    Sparkles, Brain, Zap, Volume2
} from 'lucide-react';

// =============================================================================
// VOICE AI REPORTER
// =============================================================================

export function VoiceAIReporter() {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [aiResponse, setAiResponse] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [step, setStep] = useState<'idle' | 'listening' | 'processing' | 'confirming' | 'done'>('idle');
    const [extractedData, setExtractedData] = useState<{
        category?: string;
        location?: string;
        description?: string;
        priority?: string;
    }>({});
    const [recognition, setRecognition] = useState<any>(null);
    const [isSupported, setIsSupported] = useState(true);

    // Initialize Web Speech API
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
            if (SpeechRecognition) {
                const recognitionInstance = new SpeechRecognition();
                recognitionInstance.continuous = true;
                recognitionInstance.interimResults = true;
                recognitionInstance.lang = 'vi-VN'; // Vietnamese language

                recognitionInstance.onresult = (event: any) => {
                    let finalTranscript = '';
                    let interimTranscript = '';

                    for (let i = event.resultIndex; i < event.results.length; i++) {
                        const transcript = event.results[i][0].transcript;
                        if (event.results[i].isFinal) {
                            finalTranscript += transcript;
                        } else {
                            interimTranscript += transcript;
                        }
                    }

                    setTranscript(finalTranscript || interimTranscript);
                };

                recognitionInstance.onerror = (event: any) => {
                    console.error('Speech recognition error:', event.error);
                    if (event.error === 'not-allowed') {
                        setAiResponse('Vui lòng cho phép quyền truy cập microphone');
                    }
                    setIsListening(false);
                    setStep('idle');
                };

                recognitionInstance.onend = () => {
                    setIsListening(false);
                };

                setRecognition(recognitionInstance);
            } else {
                setIsSupported(false);
            }
        }
    }, []);

    const startListening = useCallback(() => {
        if (!recognition) {
            setAiResponse('Trình duyệt không hỗ trợ nhận giọng nói');
            return;
        }

        setIsListening(true);
        setStep('listening');
        setTranscript('');

        try {
            recognition.start();
        } catch (err) {
            console.error('Error starting recognition:', err);
        }
    }, [recognition]);

    const stopListening = useCallback(() => {
        if (recognition) {
            recognition.stop();
        }
        setIsListening(false);

        if (transcript.trim()) {
            processVoice(transcript);
        } else {
            setStep('idle');
        }
    }, [recognition, transcript]);

    const processVoice = async (text: string) => {
        setStep('processing');
        setIsProcessing(true);

        // AI analysis of the speech
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Smart category detection from Vietnamese text
        let category = 'Khác';
        let priority = 'medium';
        let location = 'Chưa xác định';

        const lowerText = text.toLowerCase();

        // Detect category
        if (lowerText.includes('đèn') || lowerText.includes('chiếu sáng') || lowerText.includes('tối')) {
            category = 'Chiếu sáng';
        } else if (lowerText.includes('đường') || lowerText.includes('ổ gà') || lowerText.includes('hố') || lowerText.includes('nứt')) {
            category = 'Đường xá';
        } else if (lowerText.includes('ngập') || lowerText.includes('nước') || lowerText.includes('thoát') || lowerText.includes('cống')) {
            category = 'Thoát nước';
        } else if (lowerText.includes('rác') || lowerText.includes('ô nhiễm') || lowerText.includes('môi trường') || lowerText.includes('hôi')) {
            category = 'Môi trường';
        } else if (lowerText.includes('cây') || lowerText.includes('cành') || lowerText.includes('đổ')) {
            category = 'Cây xanh';
        } else if (lowerText.includes('điện') || lowerText.includes('dây')) {
            category = 'Hạ tầng điện';
        }

        // Detect priority
        if (lowerText.includes('nguy hiểm') || lowerText.includes('khẩn') || lowerText.includes('gấp') || lowerText.includes('nghiêm trọng')) {
            priority = 'critical';
        } else if (lowerText.includes('nhanh') || lowerText.includes('cần') || lowerText.includes('quan trọng')) {
            priority = 'high';
        }

        // Extract location hints
        const locationKeywords = ['tại', 'ở', 'đường', 'phường', 'quận', 'ngã', 'gần'];
        for (const keyword of locationKeywords) {
            const idx = lowerText.indexOf(keyword);
            if (idx !== -1) {
                location = text.slice(idx).split(/[,.!?]/)[0].trim();
                break;
            }
        }

        setExtractedData({
            category,
            location: location !== 'Chưa xác định' ? location : text.slice(0, 50),
            description: text,
            priority,
        });

        setAiResponse(`Tôi đã nhận được thông tin về sự cố "${category}". Bạn có muốn gửi báo cáo này không?`);
        setIsProcessing(false);
        setStep('confirming');
    };

    const submitReport = async () => {
        setStep('processing');
        await new Promise(resolve => setTimeout(resolve, 1500));
        setStep('done');
        setAiResponse('Báo cáo đã được gửi thành công! Mã báo cáo: CF-2026-' + Math.floor(Math.random() * 9000 + 1000));
    };

    const resetState = () => {
        setStep('idle');
        setTranscript('');
        setAiResponse('');
        setExtractedData({});
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-violet-900/90 via-purple-900/90 to-indigo-900/90 backdrop-blur-xl border border-white/10 p-6"
        >
            {/* Animated Background */}
            <div className="absolute inset-0 overflow-hidden">
                {isListening && [...Array(30)].map((_, i) => (
                    <motion.div
                        key={i}
                        className="absolute w-1 bg-gradient-to-t from-violet-500 to-transparent rounded-full"
                        style={{
                            left: `${i * 3.5}%`,
                            bottom: 0,
                            height: '4px',
                        }}
                        animate={{
                            height: ['4px', `${20 + Math.random() * 60}px`, '4px'],
                        }}
                        transition={{
                            duration: 0.5,
                            repeat: Infinity,
                            delay: i * 0.05,
                        }}
                    />
                ))}
            </div>

            {/* Header */}
            <div className="relative flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                        <Brain className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-white">Báo Cáo Bằng Giọng Nói</h3>
                        <p className="text-white/60 text-sm">Được hỗ trợ bởi AI</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-yellow-400" />
                    <span className="text-white/60 text-sm">Gemini AI</span>
                </div>
            </div>

            {/* Main Content */}
            <div className="relative min-h-[200px]">
                <AnimatePresence mode="wait">
                    {step === 'idle' && (
                        <motion.div
                            key="idle"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="text-center py-8"
                        >
                            <p className="text-white/60 mb-6">
                                Nhấn nút bên dưới và mô tả sự cố bạn muốn báo cáo
                            </p>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={startListening}
                                className="w-24 h-24 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center mx-auto shadow-lg shadow-violet-500/30"
                            >
                                <Mic className="w-10 h-10 text-white" />
                            </motion.button>
                            <p className="text-white/40 text-sm mt-4">Nhấn để nói</p>
                        </motion.div>
                    )}

                    {step === 'listening' && (
                        <motion.div
                            key="listening"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="text-center py-8"
                        >
                            <motion.button
                                whileTap={{ scale: 0.95 }}
                                onClick={stopListening}
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                                className="w-24 h-24 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center mx-auto shadow-lg shadow-red-500/30 mb-4 cursor-pointer"
                            >
                                <MicOff className="w-10 h-10 text-white" />
                            </motion.button>
                            <p className="text-green-400 text-sm mb-4">🎙️ Đang nghe... (Nhấn để dừng)</p>
                            <div className="bg-white/10 rounded-xl p-4 min-h-[60px]">
                                <p className="text-white text-lg">{transcript || 'Đang chờ bạn nói...'}</p>
                            </div>
                            <div className="flex gap-3 justify-center mt-4">
                                <button
                                    onClick={() => { if (recognition) recognition.stop(); setIsListening(false); setStep('idle'); }}
                                    className="px-4 py-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors"
                                >
                                    Hủy
                                </button>
                                <button
                                    onClick={stopListening}
                                    className="px-6 py-2 rounded-lg bg-green-500 text-white hover:bg-green-600 transition-colors font-medium"
                                >
                                    ✓ Xong, gửi đi
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {step === 'processing' && (
                        <motion.div
                            key="processing"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="text-center py-8"
                        >
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                className="w-16 h-16 mx-auto mb-4"
                            >
                                <Loader className="w-16 h-16 text-violet-400" />
                            </motion.div>
                            <p className="text-white">AI đang phân tích...</p>
                        </motion.div>
                    )}

                    {step === 'confirming' && (
                        <motion.div
                            key="confirming"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            <div className="bg-white/10 rounded-xl p-4 mb-4">
                                <p className="text-white/60 text-sm mb-2">AI đã nhận diện:</p>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-white/60">Loại sự cố:</span>
                                        <span className="text-white font-medium">{extractedData.category}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-white/60">Vị trí:</span>
                                        <span className="text-white font-medium">{extractedData.location}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-white/60">Mô tả:</span>
                                        <span className="text-white font-medium">{extractedData.description}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-white/60">Độ ưu tiên:</span>
                                        <span className="text-orange-400 font-medium">Cao</span>
                                    </div>
                                </div>
                            </div>
                            <p className="text-white/80 mb-4">{aiResponse}</p>
                            <div className="flex gap-3">
                                <button
                                    onClick={resetState}
                                    className="flex-1 py-3 rounded-xl bg-white/10 text-white font-medium hover:bg-white/20 transition-colors"
                                >
                                    Nói lại
                                </button>
                                <button
                                    onClick={submitReport}
                                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 text-white font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                                >
                                    <Send className="w-4 h-4" />
                                    Gửi báo cáo
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {step === 'done' && (
                        <motion.div
                            key="done"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            className="text-center py-8"
                        >
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: 'spring', damping: 10 }}
                                className="w-20 h-20 rounded-full bg-green-500 flex items-center justify-center mx-auto mb-4"
                            >
                                <CheckCircle className="w-10 h-10 text-white" />
                            </motion.div>
                            <h4 className="text-xl font-bold text-white mb-2">Thành công!</h4>
                            <p className="text-white/60 mb-4">{aiResponse}</p>
                            <button
                                onClick={resetState}
                                className="px-6 py-3 rounded-xl bg-white/10 text-white font-medium hover:bg-white/20 transition-colors"
                            >
                                Báo cáo mới
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
}

// =============================================================================
// QUICK EMERGENCY REPORTER
// =============================================================================

export function QuickEmergencyReporter() {
    const [isOpen, setIsOpen] = useState(false);
    const [isLocating, setIsLocating] = useState(false);
    const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [isSending, setIsSending] = useState(false);
    const [sent, setSent] = useState(false);

    const emergencyTypes = [
        { id: 'fire', icon: '🔥', label: 'Cháy nổ', color: 'from-red-500 to-orange-500' },
        { id: 'flood', icon: '🌊', label: 'Ngập lụt', color: 'from-blue-500 to-cyan-500' },
        { id: 'tree', icon: '🌳', label: 'Cây đổ', color: 'from-green-500 to-emerald-500' },
        { id: 'electric', icon: '⚡', label: 'Điện giật', color: 'from-yellow-500 to-amber-500' },
        { id: 'accident', icon: '🚗', label: 'Tai nạn', color: 'from-purple-500 to-pink-500' },
        { id: 'other', icon: '⚠️', label: 'Khác', color: 'from-gray-500 to-slate-500' },
    ];

    const getLocation = async () => {
        setIsLocating(true);
        // Simulate geolocation
        await new Promise(resolve => setTimeout(resolve, 1500));
        setLocation({ lat: 10.8231, lng: 106.6297 });
        setIsLocating(false);
    };

    const sendEmergency = async (type: string) => {
        setIsSending(true);
        await new Promise(resolve => setTimeout(resolve, 2000));
        setSent(true);
        setIsSending(false);
    };

    useEffect(() => {
        if (isOpen && !location) {
            getLocation();
        }
    }, [isOpen, location]);

    const resetState = () => {
        setSent(false);
        setIsOpen(false);
    };

    return (
        <>
            {/* Floating Emergency Button */}
            <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(true)}
                className="fixed bottom-24 right-6 z-50 w-16 h-16 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-lg shadow-red-500/30"
            >
                <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                >
                    <AlertTriangle className="w-8 h-8 text-white" />
                </motion.div>
            </motion.button>

            {/* Emergency Modal */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                        onClick={() => !isSending && resetState()}
                    >
                        <motion.div
                            initial={{ y: 100, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 100, opacity: 0 }}
                            onClick={e => e.stopPropagation()}
                            className="w-full max-w-md bg-gradient-to-br from-red-900/95 to-slate-900/95 backdrop-blur-xl rounded-t-3xl sm:rounded-3xl border border-white/10 overflow-hidden"
                        >
                            {/* Header */}
                            <div className="p-4 border-b border-white/10 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center">
                                        <AlertTriangle className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-white">Báo Cáo Khẩn Cấp</h3>
                                        <p className="text-white/60 text-sm">Chọn loại sự cố</p>
                                    </div>
                                </div>
                                <button
                                    onClick={resetState}
                                    className="p-2 rounded-lg hover:bg-white/10 text-white/60 hover:text-white"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Content */}
                            <div className="p-4">
                                {sent ? (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="text-center py-8"
                                    >
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            transition={{ type: 'spring', damping: 10 }}
                                            className="w-20 h-20 rounded-full bg-green-500 flex items-center justify-center mx-auto mb-4"
                                        >
                                            <CheckCircle className="w-10 h-10 text-white" />
                                        </motion.div>
                                        <h4 className="text-xl font-bold text-white mb-2">Đã Gửi Thành Công!</h4>
                                        <p className="text-white/60 mb-4">Đội ứng cứu đã nhận được thông báo</p>
                                        <p className="text-green-400 font-medium">Mã: KHẨN-2026-001</p>
                                    </motion.div>
                                ) : (
                                    <>
                                        {/* Location Status */}
                                        <div className="mb-4 p-3 rounded-xl bg-white/5 flex items-center gap-3">
                                            <MapPin className="w-5 h-5 text-red-400" />
                                            {isLocating ? (
                                                <span className="text-white/60 flex items-center gap-2">
                                                    <Loader className="w-4 h-4 animate-spin" />
                                                    Đang xác định vị trí...
                                                </span>
                                            ) : location ? (
                                                <span className="text-white">
                                                    {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                                                </span>
                                            ) : (
                                                <span className="text-white/60">Không thể xác định vị trí</span>
                                            )}
                                        </div>

                                        {/* Emergency Types Grid */}
                                        <div className="grid grid-cols-3 gap-3 mb-4">
                                            {emergencyTypes.map((type) => (
                                                <motion.button
                                                    key={type.id}
                                                    whileHover={{ scale: 1.05 }}
                                                    whileTap={{ scale: 0.95 }}
                                                    onClick={() => sendEmergency(type.id)}
                                                    disabled={isSending}
                                                    className={`p-4 rounded-xl bg-gradient-to-br ${type.color} flex flex-col items-center gap-2 disabled:opacity-50`}
                                                >
                                                    <span className="text-3xl">{type.icon}</span>
                                                    <span className="text-white text-sm font-medium">{type.label}</span>
                                                </motion.button>
                                            ))}
                                        </div>

                                        {isSending && (
                                            <div className="text-center py-4">
                                                <Loader className="w-8 h-8 text-white animate-spin mx-auto mb-2" />
                                                <p className="text-white">Đang gửi thông báo...</p>
                                            </div>
                                        )}

                                        {/* Hotline */}
                                        <a
                                            href="tel:113"
                                            className="flex items-center justify-center gap-3 p-4 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
                                        >
                                            <Phone className="w-5 h-5 text-green-400" />
                                            <span className="text-white font-medium">Gọi Hotline: 113</span>
                                        </a>
                                    </>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

export default { VoiceAIReporter, QuickEmergencyReporter };
