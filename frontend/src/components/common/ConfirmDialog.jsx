
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

import {
    X,
    TriangleAlert,
    Trash2,
    LoaderCircle,
} from "lucide-react";

const ConfirmDialog = ({
    open = false,
    title = "Confirm action",
    description = "",
    confirmText = "Confirm",
    cancelText = "Cancel",
    variant = "danger",
    loading = false,
    error = "",
    onConfirm,
    onClose,
    children,
}) => {
    const dialogRef = useRef(null);
    const cancelRef = useRef(null);
    const isDanger = variant === "danger";

    // Manage native dialog and focus
    useEffect(() => {
        const dialog = dialogRef.current;

        if (!open || !dialog) {
            return;
        }

        const previousFocus = document.activeElement;
        const previousOverflow = document.body.style.overflow;

        if (!dialog.open) {
            dialog.showModal();
        }

        document.body.style.overflow = "hidden";
        cancelRef.current?.focus();

        return () => {
            if (dialog.open) {
                dialog.close();
            }

            document.body.style.overflow = previousOverflow;

            if (
                previousFocus instanceof HTMLElement &&
                previousFocus.isConnected
            ) {
                previousFocus.focus();
            }
        };
    }, [open]);

    // Prevent closing during submission
    const handleClose = () => {
        if (!loading) {
            onClose?.();
        }
    };

    const handleCancel = (event) => {
        event.preventDefault();
        handleClose();
    };

    const confirmStyle = isDanger
        ? "bg-rose-600 hover:bg-rose-700 focus-visible:ring-rose-500"
        : "bg-primary hover:bg-primary-dark focus-visible:ring-primary";

    const Icon = isDanger
        ? Trash2
        : TriangleAlert;

    if (!open) {
        return null;
    }

    return createPortal(
        <dialog
            ref={dialogRef}
            aria-labelledby="confirm-dialog-title"
            aria-describedby="confirm-dialog-description"
            onCancel={handleCancel}
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    handleClose();
                }
            }}
            className="fixed inset-0 m-auto max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-md overflow-y-auto rounded-3xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl outline-none backdrop:bg-[#110d24]/60 backdrop:backdrop-blur-sm dark:border-white/10 dark:bg-[#211932] dark:text-white"
        >
            <div className="p-5 sm:p-6">

                {/* Dialog heading */}
                <div className="flex items-start justify-between gap-4">
                    <div
                        className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                            isDanger
                                ? "bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300"
                                : "bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300"
                        }`}
                    >
                        <Icon size={27} strokeWidth={1.8} />
                    </div>

                    <button
                        type="button"
                        aria-label="Close confirmation dialog"
                        onClick={handleClose}
                        disabled={loading}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                        <X size={20} />
                    </button>
                </div>

                <h2
                    id="confirm-dialog-title"
                    className="mt-5 font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white"
                >
                    {title}
                </h2>

                <p
                    id="confirm-dialog-description"
                    className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400"
                >
                    {description}
                </p>

                {/* Custom dialog content */}
                {children && (
                    <div className="mt-5">
                        {children}
                    </div>
                )}

                {/* Request error */}
                {error && (
                    <div
                        role="alert"
                        className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs leading-5 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300"
                    >
                        <TriangleAlert
                            size={16}
                            className="mt-0.5 shrink-0"
                        />

                        <span>{error}</span>
                    </div>
                )}

                {/* Dialog actions */}
                <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5 dark:border-white/10">

                    <button
                        ref={cancelRef}
                        type="button"
                        onClick={handleClose}
                        disabled={loading}
                        className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
                    >
                        {cancelText}
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading || !onConfirm}
                        aria-busy={loading}
                        className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${confirmStyle}`}
                    >
                        {loading ? (
                            <LoaderCircle
                                size={17}
                                className="animate-spin"
                            />
                        ) : (
                            <Icon size={17} />
                        )}

                        {loading
                            ? "Processing..."
                            : confirmText}
                    </button>

                </div>
            </div>
        </dialog>,
        document.body
    );
};

export default ConfirmDialog;
