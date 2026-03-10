import React, { useEffect } from 'react';
import { ExternalLink, AlertCircle } from 'lucide-react';

const BookAppointment = () => {
    // 💡 REPLACE THIS URL with your own Calendly link!
    // I'm using a common demo link below. If it shows "Page Not Found", 
    // it means this specific demo link is currently inactive.
    const calendlyUrl = "https://calendly.com/divakar2877/medical-consultation?month=2026-03";

    useEffect(() => {
        // Step 1: Add the script to the page
        const script = document.createElement('script');
        script.src = "https://assets.calendly.com/assets/external/widget.js";
        script.async = true;
        document.body.appendChild(script);

        // Step 2: Initialize when script is ready
        script.onload = () => {
            if (window.Calendly) {
                window.Calendly.initInlineWidget({
                    url: calendlyUrl,
                    parentElement: document.getElementById('calendly-embed-container'),
                    prefill: {},
                    utm: {}
                });
            }
        };

        return () => {
            if (document.body.contains(script)) {
                document.body.removeChild(script);
            }
        }
    }, [calendlyUrl]);

    return (
        <div className="p-6 md:p-8 animate-fade-in max-w-7xl mx-auto space-y-8">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
                        Book an Appointment
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Select a convenient time slot for your next consultation.
                    </p>
                </div>
                <div className="flex gap-2">
                    <a
                        href={calendlyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm"
                    >
                        <ExternalLink className="w-4 h-4" />
                        Open in New Tab
                    </a>
                </div>
            </header>



            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden min-h-[700px] relative">
                {/* This is where the widget will load */}
                <div
                    id="calendly-embed-container"
                    style={{ minWidth: '320px', height: '700px' }}
                ></div>
            </div>

            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 flex items-start gap-4">
                <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center text-gray-600 shadow-sm shrink-0">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <div>
                    <h4 className="font-bold text-gray-900 mb-1">Can't find a time?</h4>
                    <p className="text-sm text-gray-500 leading-relaxed">
                        If no slots are available or you have an urgent request, please message your doctor via the chat section.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default BookAppointment;
