function EmptyState({ emoji = "📭", title, subtitle, actionLabel, onAction }) {
    return (
        <div className="panel-card mx-auto flex max-w-xl flex-col items-center px-6 py-14 text-center">
            <p className="mb-4 rounded-2xl bg-slate-50 px-4 py-3 text-6xl shadow-inner">{emoji}</p>
            <h3 className="mb-2 text-2xl font-bold text-slate-800">{title}</h3>
            <p className="mb-6 max-w-md text-slate-500">{subtitle}</p>
            {actionLabel && onAction && (
                <button
                    type="button"
                    onClick={onAction}
                    className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700"
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
}

export default EmptyState;
