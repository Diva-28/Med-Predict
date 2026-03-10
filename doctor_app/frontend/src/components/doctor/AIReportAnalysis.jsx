import React, { useState } from 'react';
import { geminiService } from '../../services/geminiService';
import { Sparkles, AlertTriangle, FileText, CheckCircle } from 'lucide-react';

const AIReportAnalysis = () => {
    const [loading, setLoading] = useState(false);
    const [analyzed, setAnalyzed] = useState(false);

    const handleAnalyze = async () => {
        setLoading(true);
        await new Promise(r => setTimeout(r, 1500));
        setAnalyzed(true);
        setLoading(false);
    };

    return (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full">
            <div className="p-3 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-purple-600" /> AI Report Analysis
                </h3>
                {!analyzed && (
                    <button
                        onClick={handleAnalyze}
                        disabled={loading}
                        className="text-xs bg-purple-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-purple-700 disabled:opacity-50 transition-colors btn-interaction shadow-lg shadow-purple-600/20"
                    >
                        {loading ? 'Analyzing...' : 'Analyze Report'}
                    </button>
                )}
            </div>

            <div className="flex-1 flex flex-col md:flex-row h-[500px] md:h-auto">
                {/* Raw Text (40%) */}
                <div className="md:w-[40%] bg-gray-50 p-4 border-r border-gray-200 overflow-y-auto font-mono text-[10px] text-gray-600 leading-relaxed">
                    <h4 className="font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <FileText className="w-4 h-4" /> Raw Data
                    </h4>
                    <p>
                        PATIENT: SARAH JOHNSON<br />
                        DOB: 10/24/1989<br />
                        DOS: 01/15/2024<br /><br />
                        SUBJECTIVE: Patient presents with mild fatigue. Reports sleeping 6 hours/night.<br /><br />
                        OBJECTIVE:<br />
                        BP: 135/85 (Supine)<br />
                        HR: 78 Regular<br />
                        Lungs: Clear to auscultation<br /><br />
                        LABS (01/10/24):<br />
                        HbA1c: 5.8%<br />
                        LDL: 110 mg/dL<br />
                        HDL: 45 mg/dL<br /><br />
                        ASSESSMENT: Elevated BP noted. Pre-diabetic range A1c.<br /><br />
                        PLAN: Lifestyle modification advised. Recheck 3mo.
                    </p>
                </div>

                {/* AI Analysis (60%) */}
                <div className="md:w-[60%] p-4 overflow-y-auto bg-white relative">
                    {!analyzed ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400">
                            <div className="h-16 w-16 bg-purple-50 rounded-full flex items-center justify-center mb-4">
                                <Sparkles className="w-8 h-8 text-purple-300" />
                            </div>
                            <p className="font-medium">Ready to analyze clinical data</p>
                        </div>
                    ) : (
                        <div className="space-y-4 animate-fade-in text-sm">
                            {/* Warning Banner */}
                            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 flex items-center gap-3">
                                <AlertTriangle className="w-5 h-5 text-yellow-600 shrink-0" />
                                <span className="text-sm font-bold text-yellow-800">⚠ Clinician approval required before finalizing</span>
                            </div>

                            {/* Summary Card */}
                            <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
                                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Clinical Summary</h4>
                                <p className="text-sm text-gray-700">Patient exhibits cardiovascular risk factors including elevated blood pressure (Stage 1 Hypertension) and pre-diabetic A1c levels.</p>
                            </div>

                            {/* Key Findings with Confidence */}
                            <div>
                                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Key Findings</h4>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg border border-purple-100">
                                        <span className="text-sm font-bold text-purple-900">Stage 1 Hypertension</span>
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full border-2 border-purple-500 flex items-center justify-center text-[10px] font-bold text-purple-700 bg-white">
                                                98%
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-100">
                                        <span className="text-sm font-bold text-blue-900">Pre-Diabetes</span>
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full border-2 border-blue-500 flex items-center justify-center text-[10px] font-bold text-blue-700 bg-white">
                                                92%
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Risk Assessment */}
                            <div>
                                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Risk Assessment</h4>
                                <div className="flex gap-2">
                                    <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-bold">Cardiovascular: Moderate</span>
                                    <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-bold">Metabolic: Low-Moderate</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AIReportAnalysis;
