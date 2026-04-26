const statusConfig = {
    taken: {
        label: "✓ Taken",
        className: "border border-emerald-200 bg-emerald-50 text-emerald-800 shadow-sm",
    },
    missed: {
        label: "✗ Missed",
        className: "border border-rose-200 bg-rose-50 text-rose-800 shadow-sm",
    },
    pending: {
        label: "⏳ Pending",
        className: "border border-amber-200 bg-amber-50 text-amber-800 shadow-sm",
    },
};

function StatusBadge({ status = "pending" }) {
    const config = statusConfig[status] || statusConfig.pending;

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide uppercase ${config.className}`}
        >
            {config.label}
        </span>
    );
}

export default StatusBadge;
