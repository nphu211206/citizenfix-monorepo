/******************************************************************************
 * CitizenFix Backend - Gemini AI Service
 * 
 * REAL AI Integration with Google Gemini API for:
 * - Image Analysis (Vision)
 * - Smart Chatbot
 * - Report Summarization
 * - Priority Assessment
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

// =============================================================================
// GEMINI API CONFIGURATION
// =============================================================================

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'AIzaSyC1TEFsBSww8WsjPCRo8p5s7459hEiHW-g';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

// =============================================================================
// TYPES
// =============================================================================

interface GeminiResponse {
    candidates: Array<{
        content: {
            parts: Array<{
                text: string;
            }>;
        };
    }>;
}

interface ImageAnalysisResult {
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

// =============================================================================
// HELPER: Call Gemini API
// =============================================================================

async function callGeminiAPI(model: string, prompt: string, imageBase64?: string): Promise<string> {
    const url = `${GEMINI_API_URL}/${model}:generateContent?key=${GEMINI_API_KEY}`;

    const parts: any[] = [{ text: prompt }];

    if (imageBase64) {
        // Remove data URL prefix if present
        const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');
        parts.push({
            inline_data: {
                mime_type: 'image/jpeg',
                data: base64Data
            }
        });
    }

    const requestBody = {
        contents: [{
            parts
        }],
        generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 2048,
        },
        safetySettings: [
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' }
        ]
    };

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
        const error = await response.text();
        logger.error('Gemini API error:', error);
        throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json() as GeminiResponse;
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

// =============================================================================
// ANALYZE IMAGE - Real Gemini Vision AI
// =============================================================================

export const analyzeImage = asyncHandler(async (req: Request, res: Response) => {
    const { imageBase64 } = req.body;

    if (!imageBase64) {
        res.status(400).json({
            success: false,
            error: 'Image data is required'
        });
        return;
    }

    const prompt = `Bạn là AI chuyên gia phân tích sự cố hạ tầng đô thị tại Việt Nam.
    
Hãy phân tích hình ảnh này và trả về JSON với định dạng CHÍNH XÁC sau (chỉ trả về JSON, không có text khác):

{
    "issueType": "tên loại sự cố bằng tiếng Việt",
    "severity": "low|medium|high|critical",
    "confidence": 0.0-1.0,
    "description": "mô tả chi tiết sự cố bằng tiếng Việt",
    "suggestions": ["gợi ý xử lý 1", "gợi ý 2"],
    "priority": 1-10,
    "category": "Đường xá|Chiếu sáng|Thoát nước|Vệ sinh|Cây xanh|An toàn|Khác",
    "estimatedRepairTime": "thời gian ước tính sửa chữa",
    "safetyRisk": true|false
}

Lưu ý phân tích kỹ:
- Ổ gà, hố đường, vỉa hè hư
- Đèn đường hỏng, thiếu sáng
- Ngập nước, cống tắc
- Rác thải, ô nhiễm
- Cây đổ, cây nguy hiểm
- Biển báo hỏng, gãy
- Nguy hiểm cho người đi đường

Nếu không phải sự cố hạ tầng, trả về issueType = "Không phải sự cố" với severity = "low".`;

    try {
        const result = await callGeminiAPI('gemini-1.5-flash', prompt, imageBase64);

        // Parse JSON from response
        let analysis: ImageAnalysisResult;
        try {
            // Extract JSON from response (might be wrapped in markdown)
            const jsonMatch = result.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                analysis = JSON.parse(jsonMatch[0]);
            } else {
                throw new Error('No JSON found in response');
            }
        } catch (parseError) {
            logger.error('Failed to parse Gemini response:', result);
            // Return a default response if parsing fails
            analysis = {
                issueType: 'Sự cố không xác định',
                severity: 'medium',
                confidence: 0.5,
                description: 'AI không thể phân tích rõ ràng hình ảnh này. Vui lòng mô tả thêm chi tiết.',
                suggestions: ['Vui lòng thêm mô tả chi tiết', 'Chụp ảnh từ góc khác nếu có thể'],
                priority: 5,
                category: 'Khác',
                estimatedRepairTime: 'Chưa xác định',
                safetyRisk: false
            };
        }

        logger.info('AI Image Analysis completed:', { issueType: analysis.issueType, confidence: analysis.confidence });

        res.json({
            success: true,
            data: analysis
        });
    } catch (error: any) {
        logger.error('Gemini Vision API error:', error);
        res.status(500).json({
            success: false,
            error: 'Lỗi phân tích hình ảnh AI',
            details: error.message
        });
    }
});

// =============================================================================
// CHAT - Real Gemini AI Chatbot
// =============================================================================

export const chat = asyncHandler(async (req: Request, res: Response) => {
    const { message, context } = req.body;

    if (!message) {
        res.status(400).json({
            success: false,
            error: 'Message is required'
        });
        return;
    }

    const systemPrompt = `Bạn là CitizenBot - trợ lý AI thông minh của nền tảng CitizenFix, hệ thống báo cáo sự cố hạ tầng đô thị tại Việt Nam.

Tính cách của bạn:
- Thân thiện, nhiệt tình, chuyên nghiệp
- Sử dụng emoji phù hợp để tạo không khí gần gũi
- Trả lời ngắn gọn, súc tích nhưng đầy đủ thông tin
- Luôn hướng dẫn người dùng một cách tận tâm

Kiến thức của bạn:
- Quy trình báo cáo sự cố: upload ảnh → AI phân tích → điền thông tin → gửi
- Các loại sự cố: đường xá (ổ gà, hố), chiếu sáng (đèn hỏng), thoát nước (ngập, cống tắc), vệ sinh (rác), cây xanh, an toàn công cộng
- Các trang: Trang chủ (/), Báo cáo (/reports/create), Danh sách (/reports), Thống kê (/statistics), Đăng nhập (/login), Đăng ký (/register)
- Hotline: 1900-CITIZEN (hoạt động 24/7)
- Thời gian xử lý trung bình: 48 giờ

Ngữ cảnh hiện tại: ${context || 'Người dùng đang trò chuyện trên trang chủ'}

Lưu ý:
- Nếu người dùng hỏi về vấn đề không liên quan đến hạ tầng đô thị, hãy nhẹ nhàng hướng họ về chủ đề chính
- Đề xuất hành động cụ thể khi có thể (ví dụ: "Bạn có thể bấm vào nút Báo cáo ở menu để bắt đầu")
- Nếu là trường hợp khẩn cấp (ngập lụt nặng, cây đổ chặn đường, hố sâu nguy hiểm), hướng dẫn gọi hotline ngay`;

    // Smart fallback responses when API fails
    const getSmartFallback = (msg: string): string => {
        const lowerMsg = msg.toLowerCase();

        if (lowerMsg.includes('xin chào') || lowerMsg.includes('hello') || lowerMsg.includes('hi') || lowerMsg.includes('chào')) {
            return 'Xin chào! 👋 Tôi là CitizenBot, trợ lý AI của CitizenFix. Tôi có thể giúp bạn báo cáo sự cố hạ tầng đô thị hoặc theo dõi tình trạng xử lý. Bạn cần hỗ trợ gì ạ? 😊';
        }
        if (lowerMsg.includes('báo cáo') || lowerMsg.includes('report') || lowerMsg.includes('gửi')) {
            return 'Để tạo báo cáo mới, bạn hãy: 📝\n\n1. Bấm nút "Báo cáo" trên menu hoặc truy cập /reports/create\n2. Tải lên hình ảnh sự cố - AI sẽ tự động phân tích\n3. Điền thông tin bổ sung và xác nhận vị trí\n4. Bấm "Gửi báo cáo"\n\nCần tôi hướng dẫn chi tiết hơn không? 🤔';
        }
        if (lowerMsg.includes('theo dõi') || lowerMsg.includes('trạng thái') || lowerMsg.includes('tiến độ')) {
            return 'Để theo dõi báo cáo của bạn: 📊\n\n1. Vào mục "Báo cáo" > "Xem các báo cáo"\n2. Tìm báo cáo của bạn theo mã số hoặc tiêu đề\n3. Bấm vào để xem chi tiết và tiến độ xử lý\n\nThời gian xử lý trung bình là 48 giờ. Bạn sẽ nhận thông báo khi có cập nhật! 🔔';
        }
        if (lowerMsg.includes('khẩn cấp') || lowerMsg.includes('nguy hiểm') || lowerMsg.includes('gấp')) {
            return '🚨 Nếu đây là tình huống KHẨN CẤP, vui lòng:\n\n📞 Gọi ngay Hotline: 1900-CITIZEN (24/7)\n\n⚡ Hoặc bấm nút SOS màu đỏ ở góc màn hình để gửi báo cáo khẩn cấp với vị trí GPS tự động. Đội ngũ sẽ liên hệ bạn ngay!';
        }
        if (lowerMsg.includes('liên hệ') || lowerMsg.includes('hotline') || lowerMsg.includes('hỗ trợ')) {
            return 'Các kênh liên hệ của CitizenFix: 📞\n\n• Hotline: 1900-CITIZEN (24/7)\n• Email: support@citizenfix.vn\n• Website: citizenfix.vn\n\nHoặc bạn có thể chat với tôi bất cứ lúc nào! 😊';
        }
        if (lowerMsg.includes('cảm ơn') || lowerMsg.includes('thank')) {
            return 'Không có gì ạ! 😊 Rất vui được hỗ trợ bạn. Nếu có câu hỏi khác, cứ hỏi tôi nhé! Chúc bạn một ngày tốt lành! 🌟';
        }

        // Default response
        return 'Cảm ơn bạn đã liên hệ! 😊 Tôi là CitizenBot, có thể giúp bạn:\n\n• 📝 Hướng dẫn tạo báo cáo sự cố\n• 📊 Theo dõi tiến độ xử lý\n• ❓ Giải đáp thắc mắc về hệ thống\n\nBạn muốn tôi hỗ trợ việc gì?';
    };

    try {
        const result = await callGeminiAPI('gemini-1.5-flash', `${systemPrompt}\n\nNgười dùng: ${message}\n\nCitizenBot:`);

        res.json({
            success: true,
            data: {
                message: result.trim(),
                timestamp: new Date().toISOString()
            }
        });
    } catch (error: any) {
        logger.error('Gemini Chat API error:', error);

        // Use smart fallback instead of returning error
        const fallbackResponse = getSmartFallback(message);
        res.json({
            success: true,
            data: {
                message: fallbackResponse,
                timestamp: new Date().toISOString(),
                isFallback: true
            }
        });
    }
});

// =============================================================================
// SUMMARIZE REPORT - AI Summary
// =============================================================================

export const summarizeReport = asyncHandler(async (req: Request, res: Response) => {
    const { title, description, category, location } = req.body;

    const prompt = `Hãy tạo một bản tóm tắt ngắn gọn (2-3 câu) cho báo cáo sự cố sau:

Tiêu đề: ${title}
Mô tả: ${description}
Danh mục: ${category}
Vị trí: ${location}

Trả về một đoạn văn ngắn gọn, súc tích mô tả vấn đề và tầm quan trọng của nó.`;

    try {
        const result = await callGeminiAPI('gemini-1.5-flash', prompt);

        res.json({
            success: true,
            data: {
                summary: result.trim()
            }
        });
    } catch (error: any) {
        logger.error('Gemini Summary API error:', error);
        res.status(500).json({
            success: false,
            error: 'Lỗi tóm tắt báo cáo'
        });
    }
});

// =============================================================================
// FIND SIMILAR REPORTS - AI Matching
// =============================================================================

export const findSimilarReports = asyncHandler(async (req: Request, res: Response) => {
    const { description, category } = req.body;

    // This would ideally query the database and use AI to find similar reports
    // For now, we'll return a placeholder response

    res.json({
        success: true,
        data: {
            similar: [],
            message: 'Tính năng tìm báo cáo tương tự đang được phát triển'
        }
    });
});

// =============================================================================
// VOICE TO TEXT - Speech Recognition (preparation for future)
// =============================================================================

export const voiceToText = asyncHandler(async (req: Request, res: Response) => {
    // Placeholder for future voice recognition feature
    res.json({
        success: true,
        data: {
            text: '',
            message: 'Tính năng nhận diện giọng nói đang được phát triển'
        }
    });
});
