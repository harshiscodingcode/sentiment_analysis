import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TextInput from '../components/TextInput';
import ResultCard from '../components/ResultCard';
import Dashboard from '../components/Dashboard';
import axiosClient from '../api/axiosClient';

const Home = () => {
    const [result, setResult] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const handlePredict = async (text) => {
        setIsLoading(true);
        setError('');
        setResult(null);
        try {
            const response = await axiosClient.post('/predict', { text });
            setResult(response.data);
            // By updating the result state, we will pass a new 'key' to Dashboard, 
            // forcing it to remount and fetch the latest history from the backend!
        } catch (err) {
            setError(err.response?.data?.detail || 'An error occurred during prediction.');
            if (err.response?.status === 401) {
                handleLogout(); // Token expired
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
            {/* Navbar */}
            <header className="bg-white shadow-sm sticky top-0 z-10 border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        🧠💬 SentimentAI
                    </h1>
                    <button 
                        onClick={handleLogout}
                        className="text-sm font-medium text-gray-500 hover:text-gray-900 transition bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg"
                    >
                        Logout
                    </button>
                </div>
            </header>
            
            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
                
                {/* Prediction Section */}
                <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-3xl mx-auto w-full">
                    <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Analyze New Text</h2>
                    <TextInput onSubmit={handlePredict} isLoading={isLoading} />
                    
                    {error && (
                        <div className="mt-6 p-4 bg-red-50 text-red-700 rounded-lg text-center font-medium animate-fade-in">
                            {error}
                        </div>
                    )}
                    
                    <ResultCard result={result} />
                </section>
                
                {/* Analytics Section */}
                <section>
                    <h2 className="text-2xl font-bold text-gray-800 mb-6">Analytics Dashboard</h2>
                    {/* The key prop forces Recharts to redraw and the useEffect to run again when a new prediction happens */}
                    <Dashboard key={result ? result.confidence : 'initial'} />
                </section>
                
            </main>
        </div>
    );
};

export default Home;
