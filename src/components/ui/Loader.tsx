const Loader = () => {
    return (
        <div>
            <div className="fixed inset-0 bg-[var(--bg-panel)]/70 backdrop-blur-sm flex items-center justify-center z-50">
                <div className="w-12 h-12 border-4 border-[var(--cyan)] border-t-transparent rounded-full animate-spin"></div>
            </div>
        </div>
    )
}

export default Loader