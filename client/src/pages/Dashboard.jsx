import { useState, useEffect } from 'react';
import api from '../api/axios';
import { FaBook, FaUsers, FaExchangeAlt } from 'react-icons/fa';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data } = await api.get('/dashboard/stats');
                setStats(data);
            } catch (error) {
                console.error("Error fetching stats", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) return <div>Loading Dashboard...</div>;

    const barData = {
        labels: stats?.issuedPerMonth?.map(item => `Month ${item._id}`) || [],
        datasets: [
            {
                label: 'Books Issued',
                data: stats?.issuedPerMonth?.map(item => item.count) || [],
                backgroundColor: 'rgba(79, 70, 229, 0.5)',
            },
        ],
    };

    const pieData = {
        labels: stats?.categoryStats?.map(item => item._id) || [],
        datasets: [
            {
                label: '# of Votes',
                data: stats?.categoryStats?.map(item => item.count) || [],
                backgroundColor: [
                    'rgba(255, 99, 132, 0.5)',
                    'rgba(54, 162, 235, 0.5)',
                    'rgba(255, 206, 86, 0.5)',
                    'rgba(75, 192, 192, 0.5)',
                    'rgba(153, 102, 255, 0.5)',
                ],
                borderWidth: 1,
            },
        ],
    };

    return (
        <div>
            <h1 className="page-title">Admin Dashboard</h1>

            {/* Stats Cards */}
            <div className="grid-auto" style={{ marginBottom: '2rem' }}>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '1rem', background: 'rgba(79, 70, 229, 0.2)', borderRadius: '50%', color: 'var(--primary)' }}>
                        <FaBook size={24} />
                    </div>
                    <div>
                        <div className="label">Total Books</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats?.totalBooks}</div>
                    </div>
                </div>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '1rem', background: 'rgba(236, 72, 153, 0.2)', borderRadius: '50%', color: 'var(--secondary)' }}>
                        <FaUsers size={24} />
                    </div>
                    <div>
                        <div className="label">Total Members</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats?.totalMembers}</div>
                    </div>
                </div>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '1rem', background: 'rgba(245, 158, 11, 0.2)', borderRadius: '50%', color: 'var(--warning)' }}>
                        <FaExchangeAlt size={24} />
                    </div>
                    <div>
                        <div className="label">Bought Books</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats?.totalPurchased}</div>
                    </div>
                </div>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.2)', borderRadius: '50%', color: 'var(--success)' }}>
                        <span>$</span>
                    </div>
                    <div>
                        <div className="label">Total Revenue</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>${stats?.totalFines}</div>
                    </div>
                </div>
            </div>

            {/* Charts */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                <div className="card">
                    <h3 style={{ marginBottom: '1rem' }}>Popular Categories</h3>
                    <Pie data={pieData} />
                </div>
                <div className="card">
                    <h3 style={{ marginBottom: '1rem' }}>Books Issued (Monthly)</h3>
                    <Bar data={barData} />
                </div>
            </div>

            {/* Management Links Placeholder - Alternatively implement Tabs here */}
            <div className="card">
                <h3>Management Actions</h3>
                <p>Use the navigation or implement management tables here.</p>
                {/* Could add tabs for Manage Books, Manage Members here */}
            </div>
        </div>
    );
};

export default Dashboard;
