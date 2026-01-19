import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun, Monitor } from 'lucide-react';
import { cn } from '@/lib/utils';

type Theme = 'light' | 'dark' | 'system';

export default function ThemeToggle() {
    const [theme, setTheme] = useState<Theme>('system');
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const saved = localStorage.getItem('theme') as Theme;
        if (saved) setTheme(saved);
    }, []);

    useEffect(() => {
        if (!mounted) return;

        const root = document.documentElement;
        localStorage.setItem('theme', theme);

        if (theme === 'system') {
            const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            root.classList.toggle('dark', systemDark);
        } else {
            root.classList.toggle('dark', theme === 'dark');
        }
    }, [theme, mounted]);

    if (!mounted) return null;

    const options: { value: Theme; icon: React.ReactNode; label: string }[] = [
        { value: 'light', icon: <Sun className="w-4 h-4" />, label: 'Sáng' },
        { value: 'dark', icon: <Moon className="w-4 h-4" />, label: 'Tối' },
        { value: 'system', icon: <Monitor className="w-4 h-4" />, label: 'Hệ thống' },
    ];

    return (
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            {options.map((opt) => (
                <button
                    key={opt.value}
                    onClick={() => setTheme(opt.value)}
                    className={cn(
                        "relative px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2",
                        theme === opt.value
                            ? "text-white"
                            : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                    )}
                >
                    {theme === opt.value && (
                        <motion.div
                            layoutId="theme-indicator"
                            className="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg shadow-lg"
                            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                        />
                    )}
                    <span className="relative z-10">{opt.icon}</span>
                    <span className="relative z-10 hidden lg:inline">{opt.label}</span>
                </button>
            ))}
        </div>
    );
}
