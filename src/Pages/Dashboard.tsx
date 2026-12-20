import { useEffect, useState } from 'react'
import { _dashboardData } from '../data-services/dashboard';
import StatsCards from '../components/Dashboard/Cards';

type StatItem = {
    _id: string;
    totalBlogs: number;
    totalProjects: number;
    totalServices: number;
    label: string;
    value: string;
}

const Dashboard = () => {
    const [data, setData] = useState<StatItem[] | null>(null);
    console.log("data",data);

    const fetchDashboardData = async () => {
        try {
            const response = await _dashboardData();
            setData(response.data[0]);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        }
    }
    useEffect(() => {
        fetchDashboardData();
    }, [])
    return (
        <div>
                {/* header */}
                <div className="mb-10 mt-10 md:mt-0">
                    <div className="sheet-num mb-1">DASHBOARD</div>
                    <h1 className="font-display text-3xl font-semibold">Overview <span className="text-[var(--cyan)]">Panel</span></h1>
                </div>
                <StatsCards data={data} />
        </div>
    )
}

export default Dashboard