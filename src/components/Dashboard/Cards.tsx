const StatsCards = ({ data }: any) => {
    console.log("data from inside", data);
    const STATS = [
        { title: "Total Blogs", value: data?.totalBlogs },
        { title: "Total Projects", value: data?.totalProjects },
        { title: "Total Services", value: data?.totalServices },
    ]
    return (
        <div className="flex align-start justify-start flex-wrap gap-4">
            {
                data && (
                    STATS.map((item, index) => (

                        <div key={index} className="border border-[var(--line-strong)] bg-[var(--bg-panel)] p-5 rounded-sm">
                            <div className="font-mono text-[10px] tracking-widest uppercase text-[var(--text-dim)] mb-2">
                                {item.title}
                            </div>
                            <div className="font-display text-4xl font-bold text-[var(--cyan)]">
                                {item.value}
                            </div>
                        </div>
                    ))
                )
            }

        </div>
    )
}

export default StatsCards;