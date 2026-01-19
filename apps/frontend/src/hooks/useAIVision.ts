import { useState, useEffect } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as mobilenet from '@tensorflow-models/mobilenet';

interface AIResult {
    detected: string;
    confidence: number;
    severity: string;
    suggestion: string;
    priority: 'low' | 'medium' | 'high' | 'critical';
}

export function useAIVision() {
    const [model, setModel] = useState<mobilenet.MobileNet | null>(null);
    const [isModelLoading, setIsModelLoading] = useState(true);

    useEffect(() => {
        async function loadModel() {
            try {
                const loadedModel = await mobilenet.load();
                setModel(loadedModel);
                setIsModelLoading(false);
            } catch (error) {
                console.error('Failed to load TensorFlow model:', error);
                setIsModelLoading(false);
            }
        }
        loadModel();
    }, []);

    const analyzeImage = async (imageElement: HTMLImageElement): Promise<AIResult | null> => {
        if (!model) return null;

        try {
            const predictions = await model.classify(imageElement);
            if (!predictions || predictions.length === 0) return null;

            const topPrediction = predictions[0];
            const className = topPrediction.className.toLowerCase();
            const confidence = Math.round(topPrediction.probability * 100);

            // Heuristic Mapping for Civic Issues
            let priority: 'low' | 'medium' | 'high' | 'critical' = 'medium';
            let severity = 'Trung bình';
            let suggestion = 'Cần kiểm tra và xử lý sớm.';
            let detected = topPrediction.className;

            if (className.includes('pothole') || className.includes('hole') || className.includes('crack')) {
                priority = 'high';
                severity = 'Nghiêm trọng';
                suggestion = 'Nguy hiểm cho người tham gia giao thông. Cần xử lý gấp.';
                detected = 'Hư hỏng mặt đường (Ổ gà)';
            } else if (className.includes('trash') || className.includes('garbage') || className.includes('waste')) {
                priority = 'medium';
                severity = 'Mất vệ sinh';
                suggestion = 'Cần thu gom rác thải để đảm bảo mỹ quan đô thị.';
                detected = 'Rác thải ùn ứ';
            } else if (className.includes('fire') || className.includes('flame') || className.includes('smoke')) {
                priority = 'critical';
                severity = 'ĐẶC BIỆT NGUY HIỂM';
                suggestion = 'Yêu cầu lực lượng PCCC can thiệp NGAY LẬP TỨC!';
                detected = 'Đám cháy / Khói';
            } else if (className.includes('flood') || className.includes('water')) {
                priority = 'high';
                severity = 'Ngập úng';
                suggestion = 'Cần khơi thông cống rãnh.';
                detected = 'Ngập nước';
            } else if (className.includes('light') || className.includes('lamp')) {
                priority = 'medium';
                severity = 'Sự cố chiếu sáng';
                suggestion = 'Cần sửa chữa hệ thống đèn đường.';
                detected = 'Đèn đường hỏng';
            }

            return {
                detected,
                confidence,
                severity,
                suggestion,
                priority
            };
        } catch (error) {
            console.error('AI Analysis failed:', error);
            return null;
        }
    };

    return { analyzeImage, isModelLoading };
}
