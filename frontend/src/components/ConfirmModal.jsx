function ConfirmModal({
    isOpen,
    title,
    message,
    confirmText = "Confirm",
    confirmStyle = "danger",
    onConfirm,
    onCancel,
}) {
    if (!isOpen) {
        return null;
    }

    const confirmClass =
        confirmStyle === "primary"
            ? "bg-blue-600 hover:bg-blue-700"
            : "bg-rose-500 hover:bg-rose-600";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
            <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-2xl transition-all duration-200 scale-100">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-3xl text-rose-600">
                    !
                </div>
                <h3 className="text-center text-2xl font-bold text-slate-800">{title}</h3>
                <p className="mb-6 mt-2 text-center text-slate-500">{message}</p>
                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="flex-1 rounded-xl bg-slate-100 py-3 font-semibold text-slate-700 hover:bg-slate-200"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className={`flex-1 rounded-xl py-3 font-semibold text-white ${confirmClass}`}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmModal;
