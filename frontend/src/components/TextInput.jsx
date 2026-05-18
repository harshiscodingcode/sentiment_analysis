import React, { useState } from 'react';

const TextInput = ({ onSubmit, isLoading }) => {
    const [text, setText] = useState('');

    return (
        <div className="w-full">
            <textarea
                className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none transition-all shadow-sm"
                rows="4"
                placeholder="Type a product review or feedback here to analyze sentiment..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                disabled={isLoading}
            />
            <button
                className={`mt-4 px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow hover:bg-blue-700 transition w-full md:w-auto ${
                    isLoading || !text.trim() ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                onClick={() => {
                    onSubmit(text);
                    setText('');
                }}
                disabled={isLoading || !text.trim()}
            >
                {isLoading ? 'Analyzing...' : 'Analyze Sentiment'}
            </button>
        </div>
    );
};

export default TextInput;
