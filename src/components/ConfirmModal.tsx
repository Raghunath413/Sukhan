"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Info, X, Trash2 } from "lucide-react";

interface ConfirmModalProps {
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: "error" | "info" | "warning";
  loading?: boolean;
  disableCancel?: boolean;
}

const ConfirmModal = ({
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  variant = "error",
  loading = false,
  disableCancel = false,
}: ConfirmModalProps) => {
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    confirmRef.current?.focus();
  }, []);

  // Variant colors & icons logic
  const colors = {
    error: { bg: "bg-red-500", text: "text-red-500", border: "border-red-500/20", icon: <Trash2 size={24} /> },
    info: { bg: "bg-emerald-500", text: "text-emerald-500", border: "border-emerald-500/20", icon: <Info size={24} /> },
    warning: { bg: "bg-amber-500", text: "text-amber-500", border: "border-amber-500/20", icon: <AlertTriangle size={24} /> },
  };

  const currentTheme = colors[variant] || colors.error;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Overlay with Blur */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={!disableCancel ? onCancel : undefined}
        className="absolute inset-0 bg-[#020617]/80 backdrop-blur-md"
      />

      {/* Modal Content */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="relative w-full max-w-md overflow-hidden rounded-[2.5rem] bg-slate-900 border border-slate-800 shadow-2xl shadow-black/50"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Visual Stripe */}
        <div className={`h-1.5 w-full ${currentTheme.bg}`} />

        <div className="p-8">
          {/* Icon & Title */}
          <div className="flex items-start gap-4 mb-6">
            <div className={`p-3 rounded-2xl bg-slate-950 border ${currentTheme.border} ${currentTheme.text}`}>
              {currentTheme.icon}
            </div>
            <div className="flex-1">
              {title && (
                <h3 className="text-xl font-serif font-bold text-white mb-1 tracking-tight">
                  {title}
                </h3>
              )}
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                Action Required
              </p>
            </div>
            {!disableCancel && (
              <button onClick={onCancel} className="text-slate-600 hover:text-white transition-colors">
                <X size={20} />
              </button>
            )}
          </div>

          {/* Message */}
          {message && (
            <p className="text-slate-400 text-sm leading-relaxed mb-8 font-medium">
              {message}
            </p>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onCancel}
              disabled={disableCancel}
              className="flex-1 px-6 py-4 rounded-2xl bg-slate-800/50 hover:bg-slate-800 text-slate-400 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50"
            >
              {cancelText}
            </button>

            <button
              ref={confirmRef}
              onClick={onConfirm}
              disabled={loading}
              className={`flex-1 px-6 py-4 rounded-2xl ${currentTheme.bg} hover:brightness-110 text-white text-[10px] font-black uppercase tracking-widest transition-all shadow-lg active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2`}
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              ) : null}
              {loading ? "Processing..." : confirmText}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ConfirmModal;