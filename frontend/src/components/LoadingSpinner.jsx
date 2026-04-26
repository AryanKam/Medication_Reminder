function LoadingSpinner({ fullPage = false, label = "Loading..." }) {
    const wrapperClass = fullPage
        ? "fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-[2px]"
        : "flex items-center justify-center py-12";

    return (
        <div className={wrapperClass}>
            <div className="panel-card flex flex-col items-center px-8 py-6">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
                <p className="mt-3 text-sm font-semibold text-slate-600">{label}</p>
            </div>
        </div>
    );
}

export default LoadingSpinner;
