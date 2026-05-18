import React from 'react';

const ResultCard = ({ result }) => {
    if (!result) return null;

    const { sentiment, confidence } = result;

    const colors = {
        Positive: "bg-green-50 text-green-800 border-green-200",
        Negative: "bg-red-50 text-red-800 border-red-200",
        Neutral: "bg-gray-50 text-gray-800 border-gray-200"
    };

    const emojis = {
        Positive: "😊",
        Negative: "😡",
        Neutral: "😐"
    };

    return (
        <div className={`mt-6 p-6 border rounded-xl shadow-sm ${colors[sentiment]} flex flex-col items-center animate-fade-in`}>
            <div className="text-5xl mb-3">{emojis[sentiment]}</div>
            <h3 className="text-2xl font-bold mb-1">{sentiment}</h3>
            <p className="text-sm font-medium opacity-80">
                Model Confidence: {(confidence * 100).toFixed(1)}%
            </p>
        </div>
    );
};

export default ResultCard;
