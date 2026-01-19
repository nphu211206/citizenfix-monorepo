/******************************************************************************
 * CitizenFix Frontend - Real Gemini AI Hook
 * 
 * Hook for REAL AI image analysis using Google Gemini Vision API
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import { useState, useCallback } from 'react';

// =============================================================================
// TYPES
// =============================================================================

export interface AIAnalysisResult {
    issueType: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    confidence: number;
    description: string;
    suggestions: string[];
    priority: number;
    category: string;
    estimatedRepairTime: string;
    safetyRisk: boolean;
}

interface UseGeminiAIReturn {
    isAnalyzing: boolean;
    error: string | null;
    result: AIAnalysisResult | null;
    analyzeImage: (imageBase64: string) => Promise<AIAnalysisResult | null>;
    reset: () => void;
}

// =============================================================================
// API BASE URL
// =============================================================================

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000') + '/api';

// =============================================================================
// HOOK
// =============================================================================

export function useGeminiAI(): UseGeminiAIReturn {
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<AIAnalysisResult | null>(null);

    const analyzeImage = useCallback(async (imageBase64: string): Promise<AIAnalysisResult | null> => {
        setIsAnalyzing(true);
        setError(null);
        setResult(null);

        try {
            const response = await fetch(`${API_BASE}/ai/analyze-image`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ imageBase64 }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Lỗi phân tích ảnh');
            }

            if (data.success && data.data) {
                setResult(data.data);
                return data.data;
            } else {
                throw new Error('Không nhận được kết quả phân tích');
            }
        } catch (err: any) {
            const errorMessage = err.message || 'Lỗi kết nối đến AI';
            setError(errorMessage);
            return null;
        } finally {
            setIsAnalyzing(false);
        }
    }, []);

    const reset = useCallback(() => {
        setIsAnalyzing(false);
        setError(null);
        setResult(null);
    }, []);

    return {
        isAnalyzing,
        error,
        result,
        analyzeImage,
        reset,
    };
}

// =============================================================================
// CHATBOT HOOK
// =============================================================================

interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

interface UseGeminiChatReturn {
    messages: ChatMessage[];
    isLoading: boolean;
    error: string | null;
    sendMessage: (message: string, context?: string) => Promise<void>;
    clearMessages: () => void;
}

export function useGeminiChat(): UseGeminiChatReturn {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const sendMessage = useCallback(async (message: string, context?: string) => {
        if (!message.trim()) return;

        // Add user message
        const userMessage: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            content: message,
            timestamp: new Date(),
        };
        setMessages(prev => [...prev, userMessage]);
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch(`${API_BASE}/ai/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message, context }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Lỗi chatbot');
            }

            if (data.success && data.data) {
                const assistantMessage: ChatMessage = {
                    id: (Date.now() + 1).toString(),
                    role: 'assistant',
                    content: data.data.message,
                    timestamp: new Date(data.data.timestamp),
                };
                setMessages(prev => [...prev, assistantMessage]);
            }
        } catch (err: any) {
            setError(err.message || 'Lỗi kết nối chatbot');
            // Add error message
            const errorMessage: ChatMessage = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: 'Xin lỗi, tôi đang gặp sự cố. Vui lòng thử lại sau! 😅',
                timestamp: new Date(),
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const clearMessages = useCallback(() => {
        setMessages([]);
        setError(null);
    }, []);

    return {
        messages,
        isLoading,
        error,
        sendMessage,
        clearMessages,
    };
}

// =============================================================================
// HELPER: Convert File to Base64
// =============================================================================

export function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                resolve(reader.result);
            } else {
                reject(new Error('Failed to convert file to base64'));
            }
        };
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}

// =============================================================================
// SEVERITY HELPERS
// =============================================================================

export const severityConfig = {
    low: { label: 'Thấp', color: 'text-success-600 bg-success-100', icon: '✅' },
    medium: { label: 'Trung bình', color: 'text-warning-600 bg-warning-100', icon: '⚠️' },
    high: { label: 'Cao', color: 'text-danger-600 bg-danger-100', icon: '🔴' },
    critical: { label: 'Nghiêm trọng', color: 'text-danger-700 bg-danger-200', icon: '🚨' },
};

export const categoryMapping: Record<string, number> = {
    'Đường xá': 1,
    'Chiếu sáng': 2,
    'Thoát nước': 3,
    'Vệ sinh': 4,
    'Cây xanh': 5,
    'An toàn': 6,
    'Khác': 7,
};
