function PageHeader({ title, subtitle, action }) {
    return (
        <div className="page-hero px-6 py-5 md:px-8">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="page-title text-2xl md:text-3xl">{title}</h1>
                    {subtitle && <p className="page-subtitle mt-1 text-sm">{subtitle}</p>}
                </div>

                {action && (
                    <button
                        type="button"
                        onClick={action.onClick}
                        className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700"
                    >
                        {action.icon && <span>{action.icon}</span>}
                        <span>{action.label}</span>
                    </button>
                )}
            </div>
        </div>
    );
}

export default PageHeader;
