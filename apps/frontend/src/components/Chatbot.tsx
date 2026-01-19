/******************************************************************************
 * CitizenFix Frontend - Smart AI Chatbot with Real Gemini
 * 
 * Premium chatbot component using REAL Gemini AI for:
 * - Natural language conversations
 * - Context-aware responses
 * - Navigation assistance
 * 
 * Author: CitizenFix Team
 * Version: 2.0.0
 *****************************************************************************/

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/router';
import {
    MessageCircle,
    X,
    Send,
    Sparkles,
    Bot,
    User,
    Loader2,
    Maximize2,
    Minimize2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useGeminiChat } from '@/hooks/useGeminiAI';

// =============================================================================
// QUICK SUGGESTIONS
// =============================================================================

const quickSuggestions = [
    'Làm sao để báo cáo sự cố?',
    'Theo dõi trạng thái báo cáo',
    'Thời gian xử lý bao lâu?',
    'Liên hệ hỗ trợ',
];

// =============================================================================
// COMPONENT
// =============================================================================

export default function Chatbot() {
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [inputValue, setInputValue] = useState('');
    const [showWelcome, setShowWelcome] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const { messages, isLoading, sendMessage, clearMessages } = useGeminiChat();

    // Scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Focus input when opened
    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [isOpen]);

    const handleSend = async () => {
        if (!inputValue.trim() || isLoading) return;

        const message = inputValue;
        setInputValue('');
        setShowWelcome(false);

        await sendMessage(message, `Page: ${router.pathname}`);
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleQuickSuggestion = (suggestion: string) => {
        setInputValue(suggestion);
        setTimeout(() => handleSend(), 100);
    };

    return (
        <>
            {/* Floating Button */}
            <AnimatePresence>
                {!isOpen && (
                    <motion.button
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setIsOpen(true)}
                        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 text-white shadow-lg shadow-primary-500/40 flex items-center justify-center group"
                    >
                        <Sparkles className="w-6 h-6" />

                        {/* Pulse animation */}
                        <motion.div
                            className="absolute inset-0 rounded-full bg-primary-500"
                            animate={{ scale: [1, 1.5, 1.5], opacity: [0.5, 0, 0] }}
                            transition={{ duration: 2, repeat: Infinity }}
                        />

                        {/* Tooltip */}
                        <div className="absolute bottom-full right-0 mb-2 px-3 py-1.5 bg-surface-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                            Trợ lý AI CitizenBot
                        </div>
                    </motion.button>
                )}
            </AnimatePresence>

            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8, y: 50 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8, y: 50 }}
                        transition={{ type: 'spring', damping: 25 }}
                        className={cn(
                            "fixed z-50 bg-white dark:bg-surface-900 rounded-2xl shadow-2xl border border-surface-200 dark:border-surface-700 overflow-hidden flex flex-col",
                            isExpanded
                                ? "inset-4 md:inset-8"
                                : "bottom-6 right-6 w-[380px] h-[550px] max-w-[calc(100vw-3rem)] max-h-[calc(100vh-6rem)]"
                        )}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-primary-500 to-accent-500 text-white">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                                    <Bot className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">CitizenBot AI</h3>
                                    <div className="flex items-center gap-1 text-xs text-white/80">
                                        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                                        Powered by Gemini AI
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-1">
                                <button
                                    onClick={() => setIsExpanded(!isExpanded)}
                                    className="p-2 rounded-lg hover:bg-white/20 transition-colors hidden md:block"
                                >
                                    {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                                </button>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-2 rounded-lg hover:bg-white/20 transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {/* Welcome Message */}
                            {showWelcome && messages.length === 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="text-center py-6"
                                >
                                    <motion.div
                                        className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary-100 to-accent-100 dark:from-primary-900/30 dark:to-accent-900/30 flex items-center justify-center"
                                        animate={{ rotate: [0, 10, -10, 0] }}
                                        transition={{ duration: 2, repeat: Infinity }}
                                    >
                                        <Sparkles className="w-8 h-8 text-primary-500" />
                                    </motion.div>
                                    <h4 className="text-lg font-semibold text-surface-900 dark:text-white mb-2">
                                        Xin chào! Tôi là CitizenBot 👋
                                    </h4>
                                    <p className="text-sm text-surface-500 dark:text-surface-400 mb-6">
                                        Tôi có thể giúp bạn báo cáo sự cố, trả lời câu hỏi,<br />
                                        và hướng dẫn sử dụng nền tảng CitizenFix.
                                    </p>

                                    {/* Quick Suggestions */}
                                    <div className="flex flex-wrap gap-2 justify-center">
                                        {quickSuggestions.map((suggestion, index) => (
                                            <motion.button
                                                key={index}
                                                initial={{ opacity: 0, scale: 0.8 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: 0.1 * index }}
                                                onClick={() => handleQuickSuggestion(suggestion)}
                                                className="px-3 py-1.5 rounded-full text-xs font-medium bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 hover:bg-primary-100 dark:hover:bg-primary-900/30 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                                            >
                                                {suggestion}
                                            </motion.button>
                                        ))}
                                    </div>
                                </motion.div>
                            )}

                            {/* Chat Messages */}
                            {messages.map((msg, index) => (
                                <motion.div
                                    key={msg.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className={cn(
                                        "flex gap-3",
                                        msg.role === 'user' ? "flex-row-reverse" : ""
                                    )}
                                >
                                    <div className={cn(
                                        "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                                        msg.role === 'user'
                                            ? "bg-primary-500 text-white"
                                            : "bg-gradient-to-br from-primary-100 to-accent-100 dark:from-primary-900/50 dark:to-accent-900/50 text-primary-600 dark:text-primary-400"
                                    )}>
                                        {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                                    </div>
                                    <div className={cn(
                                        "max-w-[75%] px-4 py-3 rounded-2xl text-sm",
                                        msg.role === 'user'
                                            ? "bg-primary-500 text-white rounded-br-md"
                                            : "bg-surface-100 dark:bg-surface-800 text-surface-800 dark:text-surface-200 rounded-bl-md"
                                    )}>
                                        <div className="whitespace-pre-wrap">{msg.content}</div>
                                    </div>
                                </motion.div>
                            ))}

                            {/* Loading */}
                            {isLoading && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="flex gap-3"
                                >
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-100 to-accent-100 dark:from-primary-900/50 dark:to-accent-900/50 flex items-center justify-center">
                                        <Bot className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                                    </div>
                                    <div className="bg-surface-100 dark:bg-surface-800 px-4 py-3 rounded-2xl rounded-bl-md">
                                        <div className="flex gap-1">
                                            {[0, 1, 2].map((i) => (
                                                <motion.div
                                                    key={i}
                                                    className="w-2 h-2 rounded-full bg-surface-400"
                                                    animate={{ y: [0, -5, 0] }}
                                                    transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.2 }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <div className="p-4 border-t border-surface-200 dark:border-surface-700">
                            <div className="flex gap-2">
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    onKeyPress={handleKeyPress}
                                    placeholder="Nhập tin nhắn..."
                                    className="flex-1 px-4 py-3 rounded-xl bg-surface-100 dark:bg-surface-800 border-0 text-surface-900 dark:text-white placeholder-surface-400 focus:ring-2 focus:ring-primary-500 outline-none text-sm"
                                    disabled={isLoading}
                                />
                                <motion.button
                                    onClick={handleSend}
                                    disabled={!inputValue.trim() || isLoading}
                                    className="px-4 py-3 rounded-xl bg-primary-500 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    {isLoading ? (
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <Send className="w-5 h-5" />
                                    )}
                                </motion.button>
                            </div>
                            <p className="text-center text-xs text-surface-400 mt-2">
                                AI có thể mắc lỗi. Kiểm tra thông tin quan trọng.
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
