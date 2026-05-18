import React, { useState, useEffect } from 'react';
import { 
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell,
    BarChart, Bar
} from 'recharts';
import axiosClient from '../api/axiosClient';
import HistoryTable from './HistoryTable';

const Dashboard = () => {
    const [history, setHistory] = useState([]);
    const [keywords, setKeywords] = useState({ positive: [], negative: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [histRes, keyRes] = await Promise.all([
                    axiosClient.get('/history'),
                    axiosClient.get('/keywords')
                ]);
                setHistory(histRes.data);
                setKeywords(keyRes.data);
            } catch (err) {
                console.error("Failed to fetch dashboard data:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <div className="p-8 text-center text-gray-500 animate-pulse">Loading Analytics...</div>;

    // ──────────────────────────────────────────
    // Metrics calculation
    // ──────────────────────────────────────────
    const total = history.length;
    const posCount = history.filter(h => h.sentiment === 'Positive').length;
    const negCount = history.filter(h => h.sentiment === 'Negative').length;
    
    const posRate = total ? ((posCount / total) * 100).toFixed(1) : 0;
    const negRate = total ? ((negCount / total) * 100).toFixed(1) : 0;
    const avgConf = total ? (history.reduce((acc, curr) => acc + curr.confidence, 0) / total * 100).toFixed(1) : 0;

    // ──────────────────────────────────────────
    // Donut Chart Data
    // ──────────────────────────────────────────
    const donutData = [
        { name: 'Positive', value: posCount },
        { name: 'Negative', value: negCount },
        { name: 'Neutral', value: total - posCount - negCount }
    ];
    const COLORS = ['#22c55e', '#ef4444', '#9ca3af']; // Green, Red, Gray

    // ──────────────────────────────────────────
    // Confidence Buckets Data
    // ──────────────────────────────────────────
    const buckets = { '50-60%': 0, '60-70%': 0, '70-80%': 0, '80-90%': 0, '90-100%': 0 };
    history.forEach(h => {
        const c = h.confidence * 100;
        if (c < 60) buckets['50-60%']++;
        else if (c < 70) buckets['60-70%']++;
        else if (c < 80) buckets['70-80%']++;
        else if (c < 90) buckets['80-90%']++;
        else buckets['90-100%']++;
    });
    const confidenceData = Object.keys(buckets).map(k => ({ name: k, count: buckets[k] }));

    // ──────────────────────────────────────────
    // Keywords Horizontal Bar Chart
    // ──────────────────────────────────────────
    const keywordData = [
        ...keywords.positive.map(k => ({ word: `${k.word} (+)`, count: k.count, type: 'pos' })),
        ...keywords.negative.map(k => ({ word: `${k.word} (-)`, count: k.count, type: 'neg' }))
    ];

    // ──────────────────────────────────────────
    // Line Chart (Daily aggregation)
    // ──────────────────────────────────────────
    const dateMap = {};
    history.forEach(h => {
        const d = new Date(h.predicted_at).toLocaleDateString();
        if (!dateMap[d]) dateMap[d] = { date: d, Positive: 0, Negative: 0, Neutral: 0 };
        dateMap[d][h.sentiment]++;
    });
    // Convert to array, grab the last 7 days, and reverse to show chronological order
    const lineData = Object.values(dateMap).slice(0, 7).reverse();

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-sm font-medium">Total Predictions</p>
                    <p className="text-4xl font-extrabold mt-2 text-gray-800">{total}</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-sm font-medium">Positive Rate</p>
                    <p className="text-4xl font-extrabold mt-2 text-green-500">{posRate}%</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-sm font-medium">Negative Rate</p>
                    <p className="text-4xl font-extrabold mt-2 text-red-500">{negRate}%</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-sm font-medium">Avg Confidence</p>
                    <p className="text-4xl font-extrabold mt-2 text-blue-500">{avgConf}%</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* 1. Line Chart */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80">
                    <h3 className="font-semibold mb-4 text-gray-700">Sentiment Over Time (Last 7 Active Days)</h3>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={lineData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                            <XAxis dataKey="date" tick={{fontSize: 12, fill: '#6b7280'}} axisLine={false} tickLine={false} />
                            <YAxis tick={{fontSize: 12, fill: '#6b7280'}} axisLine={false} tickLine={false} />
                            <RechartsTooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                            <Legend wrapperStyle={{fontSize: '12px'}} />
                            <Line type="monotone" dataKey="Positive" stroke="#22c55e" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
                            <Line type="monotone" dataKey="Negative" stroke="#ef4444" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
                            <Line type="monotone" dataKey="Neutral" stroke="#9ca3af" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* 2. Donut Chart */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80">
                    <h3 className="font-semibold mb-4 text-gray-700">All-Time Distribution</h3>
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={donutData} innerRadius={70} outerRadius={100} paddingAngle={5} dataKey="value" stroke="none">
                                {donutData.map((entry, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                            </Pie>
                            <RechartsTooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                            <Legend wrapperStyle={{fontSize: '12px'}} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* 3. Confidence Bar Chart */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80">
                    <h3 className="font-semibold mb-4 text-gray-700">Model Confidence Distribution</h3>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={confidenceData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                            <XAxis dataKey="name" tick={{fontSize: 12, fill: '#6b7280'}} axisLine={false} tickLine={false} />
                            <YAxis tick={{fontSize: 12, fill: '#6b7280'}} axisLine={false} tickLine={false} />
                            <RechartsTooltip cursor={{fill: '#f3f4f6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                            <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* 4. Keywords Horizontal Bar Chart */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80">
                    <h3 className="font-semibold mb-4 text-gray-700">Top Extract Keywords</h3>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={keywordData} layout="vertical" margin={{ left: 30 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
                            <XAxis type="number" tick={{fontSize: 12, fill: '#6b7280'}} axisLine={false} tickLine={false} />
                            <YAxis dataKey="word" type="category" tick={{fontSize: 12, fill: '#374151', fontWeight: 500}} axisLine={false} tickLine={false} width={90} />
                            <RechartsTooltip cursor={{fill: '#f3f4f6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                            <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                                {keywordData.map((entry, index) => (
                                    <Cell key={index} fill={entry.type === 'pos' ? '#22c55e' : '#ef4444'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 5. Recent Feed Table */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="font-semibold mb-4 text-gray-700">Recent Predictions Feed</h3>
                <HistoryTable history={history.slice(0, 5)} />
            </div>
        </div>
    );
};

export default Dashboard;
