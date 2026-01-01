/******************************************************************************
 * CitizenFix Frontend - File Upload Dropzone Component
 * 
 * Drag & drop file upload with preview, progress, and animations
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

'use client';

import React, { useCallback, useState } from 'react';
import { useDropzone, FileRejection } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Upload,
    X,
    Image as ImageIcon,
    FileWarning,
    CheckCircle2,
    Loader2
} from 'lucide-react';
import { cn, formatFileSize } from '@/lib/utils';

// =============================================================================
// TYPES
// =============================================================================

interface FileWithPreview extends File {
    preview?: string;
    id: string;
}

interface FileUploadDropzoneProps {
    onFilesChange: (files: File[]) => void;
    maxFiles?: number;
    maxSize?: number; // in bytes
    acceptedTypes?: string[];
    className?: string;
}

// =============================================================================
// COMPONENT
// =============================================================================

export default function FileUploadDropzone({
    onFilesChange,
    maxFiles = 5,
    maxSize = 10 * 1024 * 1024, // 10MB
    acceptedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    className,
}: FileUploadDropzoneProps) {
    const [files, setFiles] = useState<FileWithPreview[]>([]);
    const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
    const [errors, setErrors] = useState<string[]>([]);

    const onDrop = useCallback(
        (acceptedFiles: File[], rejectedFiles: FileRejection[]) => {
            // Clear previous errors
            setErrors([]);

            // Handle rejected files
            if (rejectedFiles.length > 0) {
                const newErrors = rejectedFiles.map((rejection) => {
                    const error = rejection.errors[0];
                    if (error.code === 'file-too-large') {
                        return `${rejection.file.name}: File quá lớn (max ${formatFileSize(maxSize)})`;
                    }
                    if (error.code === 'file-invalid-type') {
                        return `${rejection.file.name}: Định dạng file không được hỗ trợ`;
                    }
                    if (error.code === 'too-many-files') {
                        return `Chỉ được upload tối đa ${maxFiles} files`;
                    }
                    return `${rejection.file.name}: ${error.message}`;
                });
                setErrors(newErrors);
            }

            // Process accepted files
            const newFiles = acceptedFiles.map((file) => {
                const fileWithPreview = Object.assign(file, {
                    preview: URL.createObjectURL(file),
                    id: `${file.name}-${Date.now()}-${Math.random().toString(36).substring(7)}`,
                }) as FileWithPreview;

                // Simulate upload progress
                simulateProgress(fileWithPreview.id);

                return fileWithPreview;
            });

            setFiles((prev) => {
                const updated = [...prev, ...newFiles].slice(0, maxFiles);
                onFilesChange(updated);
                return updated;
            });
        },
        [maxFiles, maxSize, onFilesChange]
    );

    const simulateProgress = (fileId: string) => {
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 30;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
            }
            setUploadProgress((prev) => ({ ...prev, [fileId]: Math.min(progress, 100) }));
        }, 200);
    };

    const removeFile = (fileId: string) => {
        setFiles((prev) => {
            const updated = prev.filter((f) => f.id !== fileId);
            // Revoke preview URL
            const removed = prev.find((f) => f.id === fileId);
            if (removed?.preview) {
                URL.revokeObjectURL(removed.preview);
            }
            onFilesChange(updated);
            return updated;
        });
        setUploadProgress((prev) => {
            const updated = { ...prev };
            delete updated[fileId];
            return updated;
        });
    };

    const { getRootProps, getInputProps, isDragActive, isDragAccept, isDragReject } =
        useDropzone({
            onDrop,
            accept: acceptedTypes.reduce((acc, type) => ({ ...acc, [type]: [] }), {}),
            maxFiles,
            maxSize,
            multiple: true,
        });

    const rootProps = getRootProps();

    return (
        <div className={cn('space-y-4', className)}>
            {/* Dropzone */}
            <motion.div
                onClick={rootProps.onClick}
                onKeyDown={rootProps.onKeyDown}
                onFocus={rootProps.onFocus}
                onBlur={rootProps.onBlur}
                tabIndex={rootProps.tabIndex}
                role={rootProps.role}
                className={cn(
                    'relative cursor-pointer',
                    'border-2 border-dashed rounded-2xl',
                    'p-8 transition-all duration-300',
                    'flex flex-col items-center justify-center gap-4',
                    'min-h-[200px]',

                    // Default state
                    'border-surface-300 dark:border-surface-600',
                    'bg-surface-50 dark:bg-surface-900/50',
                    'hover:border-primary-400 hover:bg-primary-50/50',
                    'dark:hover:border-primary-500 dark:hover:bg-primary-900/20',

                    // Drag active
                    isDragActive && 'border-primary-500 bg-primary-50 dark:bg-primary-900/30',

                    // Drag accept
                    isDragAccept && 'border-success-500 bg-success-50 dark:bg-success-900/30',

                    // Drag reject
                    isDragReject && 'border-danger-500 bg-danger-50 dark:bg-danger-900/30'
                )}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
            >
                <input {...getInputProps()} />

                {/* Animated Icon */}
                <motion.div
                    animate={{
                        y: isDragActive ? -10 : 0,
                        scale: isDragActive ? 1.1 : 1,
                    }}
                    transition={{ type: 'spring', stiffness: 300 }}
                    className={cn(
                        'w-16 h-16 rounded-2xl flex items-center justify-center',
                        'bg-gradient-to-br from-primary-100 to-primary-200',
                        'dark:from-primary-900/50 dark:to-primary-800/50',
                        isDragReject && 'from-danger-100 to-danger-200'
                    )}
                >
                    {isDragReject ? (
                        <FileWarning className="w-8 h-8 text-danger-500" />
                    ) : (
                        <Upload className="w-8 h-8 text-primary-500" />
                    )}
                </motion.div>

                {/* Text */}
                <div className="text-center">
                    {isDragActive ? (
                        <p className="text-lg font-medium text-primary-600 dark:text-primary-400">
                            Thả files vào đây...
                        </p>
                    ) : (
                        <>
                            <p className="text-lg font-medium text-surface-700 dark:text-surface-200">
                                Kéo thả hình ảnh vào đây
                            </p>
                            <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">
                                hoặc <span className="text-primary-600 dark:text-primary-400 font-medium">click để chọn files</span>
                            </p>
                        </>
                    )}
                </div>

                {/* File constraints */}
                <p className="text-xs text-surface-400 dark:text-surface-500">
                    Tối đa {maxFiles} files, mỗi file tối đa {formatFileSize(maxSize)}
                </p>

                {/* Animated border */}
                {isDragActive && (
                    <motion.div
                        className="absolute inset-0 rounded-2xl border-2 border-primary-500"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{
                            background: 'linear-gradient(90deg, transparent, rgba(14,165,233,0.1), transparent)',
                            backgroundSize: '200% 100%',
                            animation: 'shimmer 1.5s infinite',
                        }}
                    />
                )}
            </motion.div>

            {/* Error Messages */}
            <AnimatePresence>
                {errors.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-2"
                    >
                        {errors.map((error, index) => (
                            <div
                                key={index}
                                className="flex items-center gap-2 p-3 rounded-lg bg-danger-50 dark:bg-danger-900/30 text-danger-600 dark:text-danger-400 text-sm"
                            >
                                <FileWarning className="w-4 h-4 flex-shrink-0" />
                                <span>{error}</span>
                            </div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* File Previews */}
            <AnimatePresence>
                {files.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
                    >
                        {files.map((file, index) => (
                            <motion.div
                                key={file.id}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                transition={{ delay: index * 0.1 }}
                                className="relative group"
                            >
                                {/* Image Preview */}
                                <div className="aspect-square rounded-xl overflow-hidden bg-surface-100 dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
                                    {file.preview ? (
                                        <img
                                            src={file.preview}
                                            alt={file.name}
                                            className="w-full h-full object-cover"
                                            onLoad={() => {
                                                // Revoke URL after image loads (not needed for ongoing display)
                                            }}
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <ImageIcon className="w-8 h-8 text-surface-400" />
                                        </div>
                                    )}

                                    {/* Progress Overlay */}
                                    {uploadProgress[file.id] !== undefined && uploadProgress[file.id] < 100 && (
                                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                            <div className="text-center">
                                                <Loader2 className="w-6 h-6 text-white animate-spin mx-auto" />
                                                <span className="text-white text-sm mt-1">
                                                    {Math.round(uploadProgress[file.id])}%
                                                </span>
                                            </div>
                                        </div>
                                    )}

                                    {/* Completed Overlay */}
                                    {uploadProgress[file.id] === 100 && (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="absolute top-2 right-2"
                                        >
                                            <CheckCircle2 className="w-5 h-5 text-success-500 bg-white rounded-full" />
                                        </motion.div>
                                    )}

                                    {/* Remove Button */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            removeFile(file.id);
                                        }}
                                        className={cn(
                                            'absolute top-2 left-2',
                                            'w-6 h-6 rounded-full',
                                            'bg-danger-500 text-white',
                                            'flex items-center justify-center',
                                            'opacity-0 group-hover:opacity-100',
                                            'transition-opacity duration-200',
                                            'hover:bg-danger-600'
                                        )}
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* File Info */}
                                <div className="mt-2">
                                    <p className="text-xs font-medium text-surface-700 dark:text-surface-300 truncate">
                                        {file.name}
                                    </p>
                                    <p className="text-xs text-surface-400">
                                        {formatFileSize(file.size)}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
