function ErrorMessage({ message, onRetry }) {
    return (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5">
            <div className="flex items-start gap-3">
                <span className="mt-0.5 text-xl text-rose-500">❌</span>
                <div>
                    <p className="font-semibold text-rose-800">Something went wrong</p>
                    <p className="mt-1 text-sm text-rose-600">{message || "Please try again."}</p>
                    {onRetry && (
                        <button
                            type="button"
                            onClick={onRetry}
                            className="mt-3 rounded-lg bg-rose-600 px-4 py-2 text-sm text-white"
                        >
                            Try Again
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ErrorMessage;
