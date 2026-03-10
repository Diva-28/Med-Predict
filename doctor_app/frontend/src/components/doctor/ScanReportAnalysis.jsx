import React from 'react';

const ScanReportAnalysis = () => {
    return (
        <div className="flex flex-col h-[calc(100vh-1rem)] bg-white rounded-3xl overflow-hidden shadow-sm m-2 lg:m-3 border border-gray-100">
            {/* Header */}
            <div className="bg-white px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 leading-tight">AI Brain Tumor Analysis System</h2>
                        <p className="text-xs text-gray-500 font-medium">Upload a brain MRI scan to get AI-powered tumor detection and automatically generate a medical PDF report.</p>
                    </div>
                </div>
                <a 
                    href="https://huggingface.co/spaces/Diva2005/scan-report-analyzer" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-gray-50 text-gray-600 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-gray-100 hover:text-gray-900 transition-all border border-gray-200"
                >
                    <span>Open in New Tab</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                </a>
            </div>

            {/* Content / Iframe */}
            <div className="flex-1 w-full relative bg-gray-50">
                <iframe 
                    src="https://diva2005-scan-report-analyzer.hf.space?__theme=light" 
                    className="absolute inset-0 w-full h-full border-none"
                    title="Scan Report Analysis"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                />
            </div>
        </div>
    );
};

export default ScanReportAnalysis;
