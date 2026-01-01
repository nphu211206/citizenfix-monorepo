/******************************************************************************
 * CitizenFix Backend - File Storage Utility
 * 
 * Handles file upload with:
 *   - Multer disk storage configuration
 *   - Unique filename generation
 *   - File type validation
 *   - Size limits
 *   - Image processing with Sharp (optional)
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import multer, { FileFilterCallback } from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { Request } from 'express';
import sharp from 'sharp';
import { logger } from './logger';

// =============================================================================
// CONFIGURATION
// =============================================================================

const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';
const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE || '10485760', 10); // 10MB
const MAX_FILES = parseInt(process.env.MAX_FILES_PER_UPLOAD || '5', 10);

const ALLOWED_MIME_TYPES = (
    process.env.ALLOWED_MIME_TYPES || 'image/jpeg,image/png,image/gif,image/webp'
).split(',');

// Ensure upload directory exists
const uploadPath = path.resolve(process.cwd(), UPLOAD_DIR);
const thumbnailPath = path.join(uploadPath, 'thumbnails');

if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
}

if (!fs.existsSync(thumbnailPath)) {
    fs.mkdirSync(thumbnailPath, { recursive: true });
}

// =============================================================================
// STORAGE CONFIGURATION
// =============================================================================

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        // Organize by year/month
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const subDir = path.join(uploadPath, `${year}`, month);

        // Create subdirectory if it doesn't exist
        if (!fs.existsSync(subDir)) {
            fs.mkdirSync(subDir, { recursive: true });
        }

        cb(null, subDir);
    },

    filename: (_req, file, cb) => {
        // Generate unique filename
        const uniqueId = uuidv4();
        const ext = path.extname(file.originalname).toLowerCase();
        const sanitizedName = sanitizeFilename(path.basename(file.originalname, ext));
        const filename = `${uniqueId}-${sanitizedName}${ext}`;

        cb(null, filename);
    },
});

// =============================================================================
// FILE FILTER
// =============================================================================

const fileFilter = (
    _req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback
): void => {
    // Check MIME type
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(
            new Error(
                `Invalid file type. Allowed types: ${ALLOWED_MIME_TYPES.join(', ')}`
            )
        );
    }
};

// =============================================================================
// MULTER INSTANCE
// =============================================================================

export const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: MAX_FILE_SIZE,
        files: MAX_FILES,
    },
});

// Upload middleware for single file
export const uploadSingle = upload.single('file');

// Upload middleware for multiple files
export const uploadMultiple = upload.array('files', MAX_FILES);

// Upload middleware with custom field
export const uploadFields = upload.fields([
    { name: 'photos', maxCount: MAX_FILES },
    { name: 'documents', maxCount: MAX_FILES },
]);

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Sanitize filename to remove special characters
 */
function sanitizeFilename(filename: string): string {
    return filename
        .replace(/[^a-zA-Z0-9.-]/g, '_')
        .replace(/_+/g, '_')
        .substring(0, 50);
}

/**
 * Get relative path from absolute path
 */
export function getRelativePath(absolutePath: string): string {
    return path.relative(uploadPath, absolutePath);
}

/**
 * Get URL path for serving files
 */
export function getFileUrl(filePath: string): string {
    // If already relative, use as is
    const relativePath = filePath.startsWith(uploadPath)
        ? path.relative(uploadPath, filePath)
        : filePath;

    // Convert to URL format
    return `/uploads/${relativePath.replace(/\\/g, '/')}`;
}

/**
 * Delete a file
 */
export async function deleteFile(filePath: string): Promise<boolean> {
    try {
        const fullPath = filePath.startsWith(uploadPath)
            ? filePath
            : path.join(uploadPath, filePath);

        if (fs.existsSync(fullPath)) {
            fs.unlinkSync(fullPath);
            logger.info(`Deleted file: ${fullPath}`);
            return true;
        }
        return false;
    } catch (error) {
        logger.error('Error deleting file:', error);
        return false;
    }
}

/**
 * Get file info
 */
export function getFileInfo(filePath: string): {
    exists: boolean;
    size?: number;
    mimeType?: string;
} {
    try {
        const fullPath = filePath.startsWith(uploadPath)
            ? filePath
            : path.join(uploadPath, filePath);

        if (!fs.existsSync(fullPath)) {
            return { exists: false };
        }

        const stats = fs.statSync(fullPath);
        const ext = path.extname(fullPath).toLowerCase();
        const mimeTypes: Record<string, string> = {
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.png': 'image/png',
            '.gif': 'image/gif',
            '.webp': 'image/webp',
        };

        return {
            exists: true,
            size: stats.size,
            mimeType: mimeTypes[ext] || 'application/octet-stream',
        };
    } catch (error) {
        return { exists: false };
    }
}

// =============================================================================
// IMAGE PROCESSING
// =============================================================================

interface ProcessedImage {
    filePath: string;
    thumbnailPath: string | null;
    width: number;
    height: number;
}

/**
 * Process uploaded image - optimize and create thumbnail
 */
export async function processImage(
    inputPath: string,
    options: {
        createThumbnail?: boolean;
        thumbnailWidth?: number;
        maxWidth?: number;
        quality?: number;
    } = {}
): Promise<ProcessedImage> {
    const {
        createThumbnail = true,
        thumbnailWidth = 200,
        maxWidth = 1920,
        quality = 80,
    } = options;

    try {
        const image = sharp(inputPath);
        const metadata = await image.metadata();

        let width = metadata.width || 0;
        let height = metadata.height || 0;

        // Resize if larger than maxWidth
        if (width > maxWidth) {
            const ratio = maxWidth / width;
            width = maxWidth;
            height = Math.round(height * ratio);

            await image
                .resize(width, height, { fit: 'inside', withoutEnlargement: true })
                .jpeg({ quality })
                .toFile(inputPath + '.tmp');

            // Replace original with resized
            fs.unlinkSync(inputPath);
            fs.renameSync(inputPath + '.tmp', inputPath);
        }

        // Create thumbnail
        let thumbPath: string | null = null;
        if (createThumbnail) {
            const filename = path.basename(inputPath);
            thumbPath = path.join(thumbnailPath, `thumb_${filename}`);

            await sharp(inputPath)
                .resize(thumbnailWidth, thumbnailWidth, {
                    fit: 'cover',
                    position: 'center',
                })
                .jpeg({ quality: 70 })
                .toFile(thumbPath);
        }

        return {
            filePath: inputPath,
            thumbnailPath: thumbPath,
            width,
            height,
        };
    } catch (error) {
        logger.error('Error processing image:', error);
        return {
            filePath: inputPath,
            thumbnailPath: null,
            width: 0,
            height: 0,
        };
    }
}

// =============================================================================
// EXPORT CONFIG
// =============================================================================

export const fileStorageConfig = {
    uploadPath,
    thumbnailPath,
    maxFileSize: MAX_FILE_SIZE,
    maxFiles: MAX_FILES,
    allowedMimeTypes: ALLOWED_MIME_TYPES,
};
