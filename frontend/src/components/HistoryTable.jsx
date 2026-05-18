import React from 'react';

const HistoryTable = ({ history }) => {
    if (!history || history.length === 0) {
        return <p className="text-gray-500 text-sm italic">No predictions found yet.</p>;
    }

    const badgeColor = (sentiment) => {
        if (sentiment === 'Positive') return 'bg-green-100 text-green-800';
        if (sentiment === 'Negative') return 'bg-red-100 text-red-800';
        return 'bg-gray-100 text-gray-800';
    };

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200 rounded-lg text-sm shadow-sm">
                <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                    <tr>
                        <th className="py-3 px-6 text-left font-semibold">Text</th>
                        <th className="py-3 px-6 text-left font-semibold">Sentiment</th>
                        <th className="py-3 px-6 text-left font-semibold">Confidence</th>
                        <th className="py-3 px-6 text-left font-semibold">Date</th>
                    </tr>
                </thead>
                <tbody className="text-gray-700">
                    {history.map((item) => (
                        <tr key={item.id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                            <td className="py-3 px-6 max-w-xs truncate" title={item.text}>{item.text}</td>
                            <td className="py-3 px-6">
                                <span className={`py-1 px-3 rounded-full text-xs font-bold ${badgeColor(item.sentiment)}`}>
                                    {item.sentiment}
                                </span>
                            </td>
                            <td className="py-3 px-6">{(item.confidence * 100).toFixed(1)}%</td>
                            <td className="py-3 px-6 text-gray-500">{new Date(item.predicted_at).toLocaleString()}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default HistoryTable;
