/******************************************************************************
 * CitizenFix Frontend - Create Report Page
 * 
 * Form for creating new infrastructure reports with image upload
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import {
    Send,
    MapPin,
    AlertTriangle,
    Info,
    ArrowLeft,
    Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Layout, AnimatedButton, FileUploadDropzone } from '@/components';
import { reportsApi, categoriesApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import useSWR from 'swr';

// =============================================================================
// TYPES
// =============================================================================

interface Category {
    id: number;
    name: string;
    nameEn: string | null;
    icon: string | null;
    color: string | null;
}

interface FormData {
    title: string;
    description: string;
    categoryId: number | '';
    address: string;
    ward: string;
    district: string;
    city: string;
    priority: 'low' | 'medium' | 'high' | 'critical';
    isAnonymous: boolean;
    reporterName: string;
    reporterPhone: string;
    reporterEmail: string;
}

// =============================================================================
// COMPONENT
// =============================================================================

export default function CreateReportPage() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [files, setFiles] = useState<File[]>([]);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const [formData, setFormData] = useState<FormData>({
        title: '',
        description: '',
        categoryId: '',
        address: '',
        ward: '',
        district: '',
        city: 'TP. Hồ Chí Minh',
        priority: 'medium',
        isAnonymous: false,
        reporterName: '',
        reporterPhone: '',
        reporterEmail: '',
    });

    // Fetch categories
    const { data: categoriesData } = useSWR('/categories?activeOnly=true', async () => {
        const res = await categoriesApi.getAll(true);
        return res.data.data;
    });

    const categories: Category[] = categoriesData || [];

    // Handle input change
    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;

        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));

        // Clear error when user types
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    // Validate form
    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!formData.title.trim()) {
            newErrors.title = 'Vui lòng nhập tiêu đề';
        } else if (formData.title.length < 5) {
            newErrors.title = 'Tiêu đề phải có ít nhất 5 ký tự';
        }

        if (!formData.description.trim()) {
            newErrors.description = 'Vui lòng nhập mô tả chi tiết';
        } else if (formData.description.length < 10) {
            newErrors.description = 'Mô tả phải có ít nhất 10 ký tự';
        }

        if (!formData.categoryId) {
            newErrors.categoryId = 'Vui lòng chọn danh mục';
        }

        if (!formData.address.trim()) {
            newErrors.address = 'Vui lòng nhập địa chỉ';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle submit
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error('Vui lòng kiểm tra lại thông tin');
            return;
        }

        setIsSubmitting(true);

        try {
            const formDataToSend = new FormData();

            // Append form fields
            formDataToSend.append('title', formData.title);
            formDataToSend.append('description', formData.description);
            formDataToSend.append('categoryId', formData.categoryId.toString());
            formDataToSend.append('address', formData.address);
            formDataToSend.append('ward', formData.ward);
            formDataToSend.append('district', formData.district);
            formDataToSend.append('city', formData.city);
            formDataToSend.append('priority', formData.priority);
            formDataToSend.append('isAnonymous', formData.isAnonymous.toString());

            if (!formData.isAnonymous) {
                if (formData.reporterName) formDataToSend.append('reporterName', formData.reporterName);
                if (formData.reporterPhone) formDataToSend.append('reporterPhone', formData.reporterPhone);
                if (formData.reporterEmail) formDataToSend.append('reporterEmail', formData.reporterEmail);
            }

            // Append files
            files.forEach((file) => {
                formDataToSend.append('files', file);
            });

            const response = await reportsApi.create(formDataToSend);

            toast.success('Báo cáo đã được gửi thành công!');
            router.push(`/reports/${response.data.data.id}`);
        } catch (error: any) {
            console.error('Error creating report:', error);
            const message = error.response?.data?.error?.message || 'Có lỗi xảy ra. Vui lòng thử lại.';
            toast.error(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Layout>
            <div className="max-w-3xl mx-auto">
                {/* Back Button */}
                <motion.button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-surface-500 hover:text-surface-700 dark:hover:text-surface-300 mb-6 transition-colors"
                    whileHover={{ x: -5 }}
                >
                    <ArrowLeft className="w-5 h-5" />
                    Quay lại
                </motion.button>

                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <h1 className="text-3xl md:text-4xl font-display font-bold text-surface-900 dark:text-white mb-3">
                        Tạo báo cáo mới
                    </h1>
                    <p className="text-surface-600 dark:text-surface-400">
                        Báo cáo sự cố hạ tầng để cơ quan chức năng xử lý
                    </p>
                </motion.div>

                {/* Form */}
                <motion.form
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    onSubmit={handleSubmit}
                    className="space-y-8"
                >
                    {/* Basic Info Card */}
                    <div className="card p-6 md:p-8 space-y-6">
                        <h2 className="text-lg font-semibold text-surface-900 dark:text-white flex items-center gap-2">
                            <Info className="w-5 h-5 text-primary-500" />
                            Thông tin cơ bản
                        </h2>

                        {/* Title */}
                        <div>
                            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                                Tiêu đề báo cáo <span className="text-danger-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="VD: Đèn đường hư hỏng tại ngã tư..."
                                className={cn('input', errors.title && 'input-error')}
                            />
                            {errors.title && (
                                <p className="mt-1 text-sm text-danger-500">{errors.title}</p>
                            )}
                        </div>

                        {/* Category */}
                        <div>
                            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                                Danh mục <span className="text-danger-500">*</span>
                            </label>
                            <select
                                name="categoryId"
                                value={formData.categoryId}
                                onChange={handleChange}
                                className={cn('input', errors.categoryId && 'input-error')}
                            >
                                <option value="">Chọn danh mục</option>
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>
                            {errors.categoryId && (
                                <p className="mt-1 text-sm text-danger-500">{errors.categoryId}</p>
                            )}
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                                Mô tả chi tiết <span className="text-danger-500">*</span>
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={5}
                                placeholder="Mô tả chi tiết về sự cố, vị trí cụ thể, mức độ nghiêm trọng..."
                                className={cn('input resize-none', errors.description && 'input-error')}
                            />
                            {errors.description && (
                                <p className="mt-1 text-sm text-danger-500">{errors.description}</p>
                            )}
                            <p className="mt-1 text-sm text-surface-400">
                                {formData.description.length}/5000 ký tự
                            </p>
                        </div>

                        {/* Priority */}
                        <div>
                            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                                Mức độ ưu tiên
                            </label>
                            <div className="grid grid-cols-4 gap-3">
                                {[
                                    { value: 'low', label: 'Thấp', color: 'surface' },
                                    { value: 'medium', label: 'Trung bình', color: 'warning' },
                                    { value: 'high', label: 'Cao', color: 'danger' },
                                    { value: 'critical', label: 'Khẩn cấp', color: 'danger' },
                                ].map((p) => (
                                    <button
                                        key={p.value}
                                        type="button"
                                        onClick={() => setFormData((prev) => ({ ...prev, priority: p.value as any }))}
                                        className={cn(
                                            'py-2 px-3 rounded-xl text-sm font-medium transition-all',
                                            formData.priority === p.value
                                                ? p.value === 'critical'
                                                    ? 'bg-danger-500 text-white ring-2 ring-danger-500 ring-offset-2'
                                                    : p.value === 'high'
                                                        ? 'bg-danger-100 text-danger-700 ring-2 ring-danger-300'
                                                        : p.value === 'medium'
                                                            ? 'bg-warning-100 text-warning-700 ring-2 ring-warning-300'
                                                            : 'bg-surface-200 text-surface-700 ring-2 ring-surface-400'
                                                : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700'
                                        )}
                                    >
                                        {p.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Location Card */}
                    <div className="card p-6 md:p-8 space-y-6">
                        <h2 className="text-lg font-semibold text-surface-900 dark:text-white flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-primary-500" />
                            Vị trí sự cố
                        </h2>

                        {/* Address */}
                        <div>
                            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                                Địa chỉ cụ thể <span className="text-danger-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                placeholder="Số nhà, tên đường..."
                                className={cn('input', errors.address && 'input-error')}
                            />
                            {errors.address && (
                                <p className="mt-1 text-sm text-danger-500">{errors.address}</p>
                            )}
                        </div>

                        <div className="grid md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                                    Phường/Xã
                                </label>
                                <input
                                    type="text"
                                    name="ward"
                                    value={formData.ward}
                                    onChange={handleChange}
                                    placeholder="Phường 1"
                                    className="input"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                                    Quận/Huyện
                                </label>
                                <input
                                    type="text"
                                    name="district"
                                    value={formData.district}
                                    onChange={handleChange}
                                    placeholder="Quận 1"
                                    className="input"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                                    Thành phố/Tỉnh
                                </label>
                                <input
                                    type="text"
                                    name="city"
                                    value={formData.city}
                                    onChange={handleChange}
                                    placeholder="TP. Hồ Chí Minh"
                                    className="input"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Photos Card */}
                    <div className="card p-6 md:p-8 space-y-6">
                        <h2 className="text-lg font-semibold text-surface-900 dark:text-white flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-primary-500" />
                            Hình ảnh minh họa
                        </h2>
                        <p className="text-sm text-surface-500 dark:text-surface-400">
                            Tải lên hình ảnh để mô tả sự cố rõ ràng hơn (không bắt buộc)
                        </p>
                        <FileUploadDropzone
                            onFilesChange={setFiles}
                            maxFiles={5}
                            maxSize={10 * 1024 * 1024}
                        />
                    </div>

                    {/* Anonymous Toggle */}
                    <div className="card p-6 md:p-8">
                        <label className="flex items-start gap-4 cursor-pointer">
                            <div className="relative mt-1">
                                <input
                                    type="checkbox"
                                    name="isAnonymous"
                                    checked={formData.isAnonymous}
                                    onChange={handleChange}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-surface-200 dark:bg-surface-700 rounded-full peer-checked:bg-primary-500 transition-colors" />
                                <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow peer-checked:translate-x-5 transition-transform" />
                            </div>
                            <div>
                                <span className="font-medium text-surface-900 dark:text-white">
                                    Báo cáo ẩn danh
                                </span>
                                <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">
                                    Thông tin cá nhân của bạn sẽ không được công khai
                                </p>
                            </div>
                        </label>
                    </div>

                    {/* Contact Info (if not anonymous) */}
                    {!formData.isAnonymous && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="card p-6 md:p-8 space-y-6"
                        >
                            <h2 className="text-lg font-semibold text-surface-900 dark:text-white">
                                Thông tin liên hệ (không bắt buộc)
                            </h2>
                            <div className="grid md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                                        Họ và tên
                                    </label>
                                    <input
                                        type="text"
                                        name="reporterName"
                                        value={formData.reporterName}
                                        onChange={handleChange}
                                        placeholder="Nguyễn Văn A"
                                        className="input"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                                        Số điện thoại
                                    </label>
                                    <input
                                        type="tel"
                                        name="reporterPhone"
                                        value={formData.reporterPhone}
                                        onChange={handleChange}
                                        placeholder="0901234567"
                                        className="input"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        name="reporterEmail"
                                        value={formData.reporterEmail}
                                        onChange={handleChange}
                                        placeholder="email@example.com"
                                        className="input"
                                    />
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* Submit Button */}
                    <div className="flex justify-end gap-4">
                        <AnimatedButton
                            type="button"
                            variant="secondary"
                            onClick={() => router.back()}
                        >
                            Hủy bỏ
                        </AnimatedButton>
                        <AnimatedButton
                            type="submit"
                            variant="primary"
                            size="lg"
                            loading={isSubmitting}
                            icon={<Send className="w-5 h-5" />}
                        >
                            Gửi báo cáo
                        </AnimatedButton>
                    </div>
                </motion.form>
            </div>
        </Layout>
    );
}
