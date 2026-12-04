
import ConfirmDialog from "../common/ConfirmDialog.jsx";

const DeleteNotificationDialog = ({
    open,
    notification,
    loading = false,
    error = "",
    onConfirm,
    onClose,
}) => {
    return (
        <ConfirmDialog
            open={open}
            title="Delete notification?"
            description="This notification will be permanently removed. This action cannot be undone."
            confirmText="Delete notification"
            cancelText="Cancel"
            variant="danger"
            loading={loading}
            error={error}
            onConfirm={onConfirm}
            onClose={onClose}
        >
            {notification && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/5">

                    <p className="wrap-break-word text-sm font-semibold text-slate-900 dark:text-white">
                        {notification.title || "Notification"}
                    </p>

                    <p className="mt-2 wrap-break-word text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {notification.message ||
                            notification.description ||
                            "This notification will be deleted."}
                    </p>

                </div>
            )}
        </ConfirmDialog>
    );
};

export default DeleteNotificationDialog;
