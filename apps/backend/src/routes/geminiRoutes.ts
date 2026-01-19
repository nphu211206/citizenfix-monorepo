/******************************************************************************
 * CitizenFix Backend - Gemini AI Routes
 * 
 * API routes for Gemini AI features
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import { Router } from 'express';
import {
    analyzeImage,
    chat,
    summarizeReport,
    findSimilarReports,
    voiceToText
} from '../controllers/geminiController';

const router = Router();

/**
 * @swagger
 * /api/ai/analyze-image:
 *   post:
 *     summary: Analyze image using Gemini Vision AI
 *     tags: [AI]
 */
router.post('/analyze-image', analyzeImage);

/**
 * @swagger
 * /api/ai/chat:
 *   post:
 *     summary: Chat with CitizenBot (Gemini AI)
 *     tags: [AI]
 */
router.post('/chat', chat);

/**
 * @swagger
 * /api/ai/summarize:
 *   post:
 *     summary: Summarize a report using AI
 *     tags: [AI]
 */
router.post('/summarize', summarizeReport);

/**
 * @swagger
 * /api/ai/similar:
 *   post:
 *     summary: Find similar reports using AI
 *     tags: [AI]
 */
router.post('/similar', findSimilarReports);

/**
 * @swagger
 * /api/ai/voice-to-text:
 *   post:
 *     summary: Convert voice to text
 *     tags: [AI]
 */
router.post('/voice-to-text', voiceToText);

export default router;
