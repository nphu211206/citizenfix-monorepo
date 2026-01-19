import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Search, CheckCircle, Building2 } from 'lucide-react';
import useSWR from 'swr';
import api from '@/lib/api';
import { cn } from '@/lib/utils';

interface AssignModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAssign: (orgId: number, notes?: string) => void;
}

export default function AssignModal({ isOpen, onClose, onAssign }: AssignModalProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedOrg, setSelectedOrg] = useState<number | null>(null);
    const [notes, setNotes] = useState('');

    const { data } = useSWR('/api/organizations', async (url) => (await api.get(url)).data);
    const organizations = data?.data || [];

    const filteredOrgs = organizations.filter((org: any) =>
        org.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        org.code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
            >
                <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Phân công xử lý</h3>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 space-y-4 overflow-y-auto flex-1">
                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Tìm kiếm đơn vị..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                        />
                    </div>

                    {/* Org List */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Đơn vị có sẵn</label>
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                            {filteredOrgs.map((org: any) => (
                                <div
                                    key={org.id}
                                    onClick={() => setSelectedOrg(org.id)}
                                    className={cn(
                                        "p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between group",
                                        selectedOrg === org.id
                                            ? "border-blue-500 bg-blue-50 text-blue-700 ring-1 ring-blue-500"
                                            : "border-slate-200 hover:border-blue-300 hover:bg-slate-50"
                                    )}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={cn(
                                            "w-8 h-8 rounded-lg flex items-center justify-center transition-colors",
                                            selectedOrg === org.id ? "bg-blue-200 text-blue-700" : "bg-slate-100 text-slate-500 group-hover:bg-white"
                                        )}>
                                            <Building2 className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <div className="font-bold text-sm">{org.name}</div>
                                            <div className="text-xs opacity-70">Code: {org.code}</div>
                                        </div>
                                    </div>
                                    {selectedOrg === org.id && <CheckCircle className="w-5 h-5 text-blue-600" />}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Notes */}
                    <div>
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Ghi chú phân công</label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Nhập ghi chú cho đơn vị xử lý..."
                            className="w-full p-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500 h-24 resize-none transition-all"
                        />
                    </div>
                </div>

                <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 flex justify-end gap-3 sticky bottom-0">
                    <button onClick={onClose} className="px-4 py-2 font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors">
                        Hủy
                    </button>
                    <button
                        disabled={!selectedOrg}
                        onClick={() => selectedOrg && onAssign(selectedOrg, notes)}
                        className={cn(
                            "px-6 py-2 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2",
                            !selectedOrg ? "opacity-50 cursor-not-allowed" : "hover:bg-blue-700 hover:shadow-blue-500/40"
                        )}
                    >
                        <CheckCircle className="w-4 h-4" />
                        Xác nhận phân công
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
