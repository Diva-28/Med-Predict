import React, { useState } from 'react';
import { geminiService } from '../../services/geminiService';
import { Upload, FileText, CheckCircle, Info, CloudUpload, Trash2, AlertTriangle, Activity } from 'lucide-react';
import clsx from 'clsx';

const Records = () => {
    const [file, setFile] = useState(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState(null);
    const [dragActive, setDragActive] = useState(false);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
            setAnalysisResult(null); // Reset
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setAnalysisResult(null);
        }
    };

    const handleAnalyze = async () => {
        if (!file) return;

        setAnalyzing(true);
        // Simulate text extraction.
        const mockReportText = `
            PATIENT REPORT
            Date: Oct 20, 2023
            Test: Comprehensive Metabolic Panel
            Glucose: 105 mg/dL (High) [Ref: 70-99]
            BUN: 14 mg/dL [Ref: 6-20]
            Creatinine: 0.9 mg/dL [Ref: 0.7-1.3]
            Sodium: 140 mmol/L [Ref: 135-145]
            Potassium: 4.2 mmol/L [Ref: 3.5-5.0]
        `;

        await new Promise(r => setTimeout(r, 2000)); // Exact delay

        // Mocking the result structure if service is down, or using real one
        // Ideally service should return this structure
        const result = {
            summary: "The patient's metabolic panel shows elevated glucose levels, indicating possible pre-diabetes. Kidney and electrolyte function appear normal.",
            findings: [
                { text: "Glucose level is 105 mg/dL (High)", confidence: 98 },
                { text: "Kidney function normal", confidence: 95 },
                { text: "Electrolytes balanced", confidence: 92 }
            ],
            risks: ["Pre-diabetes", "Hyperglycemia risk"],
            actions: ["Monitor blood sugar", "Reduce carb intake", "Follow up in 3 months"],
            confidence: 96 // Overall confidence
        };

        setAnalysisResult(result);
        setAnalyzing(false);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in p-2">
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Medical Records</h2>
                <p className="text-gray-500">Upload reports for instant AI analysis.</p>
            </div>

            {/* Drag and Drop Zone */}
            <div
                className={clsx(
                    "relative border-2 border-dashed rounded-3xl p-10 text-center transition-all duration-200 ease-in-out bg-white",
                    dragActive ? "border-primary bg-blue-50/50 scale-[1.01]" : "border-gray-300 hover:border-primary/50 hover:bg-gray-50"
                )}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                <input
                    type="file"
                    accept=".pdf,.jpg,.png"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />

                <div className="flex flex-col items-center pointer-events-none">
                    <div className="h-16 w-16 bg-blue-50 text-primary rounded-full flex items-center justify-center mb-4">
                        <CloudUpload className="h-8 w-8" />
                    </div>
                    <span className="text-lg font-bold text-gray-900">Click or drag file to upload</span>
                    <span className="text-sm text-gray-500 mt-2">PDF, JPG, or PNG (Max 10MB)</span>
                </div>
            </div>

            {/* File List */}
            {file && (
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4 animate-fade-in">
                    <div className="h-12 w-12 bg-red-50 rounded-lg flex items-center justify-center text-red-500">
                        <FileText className="w-6 h-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-900 truncate">{file.name}</h4>
                        <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB • Ready to analyze</p>
                    </div>
                    <button onClick={() => setFile(null)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-red-500 transition-colors">
                        <Trash2 className="w-5 h-5" />
                    </button>
                    {!analysisResult && (
                        <button
                            onClick={handleAnalyze}
                            disabled={analyzing}
                            className="bg-primary text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-primary-hover disabled:opacity-50 flex items-center gap-2 btn-interaction shadow-lg shadow-primary/20"
                        >
                            {analyzing ? (
                                <>
                                    <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
                                    Analyzing...
                                </>
                            ) : (
                                "Analyze Report"
                            )}
                        </button>
                    )}
                </div>
            )}

            {/* Analysis Results */}
            {analysisResult && (
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden animate-fade-in">
                    <div className="bg-gradient-to-r from-teal-500 to-teal-700 px-6 py-5 flex justify-between items-center text-white">
                        <h3 className="font-bold text-lg flex items-center gap-2">
                            <Activity className="w-6 h-6" />
                            AI Analysis Result
                        </h3>
                        <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
                            <span className="text-xs font-medium">Confidence Score</span>
                            <span className="font-bold">{analysisResult.confidence}%</span>
                        </div>
                    </div>

                    {/* Confidence Meter */}
                    <div className="h-1.5 w-full bg-gray-100">
                        <div className="h-full bg-teal-500 transition-all duration-1000 ease-out" style={{ width: `${analysisResult.confidence}%` }}></div>
                    </div>

                    <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Summary & Findings */}
                        <div className="space-y-6">
                            <div>
                                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Executive Summary</h4>
                                <p className="text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">
                                    {analysisResult.summary}
                                </p>
                            </div>

                            <div>
                                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Key Findings</h4>
                                <div className="space-y-3">
                                    {(analysisResult.findings || []).map((f, i) => (
                                        <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <Info className="w-5 h-5 text-blue-500" />
                                                <span className="text-sm font-medium text-gray-800">{f.text}</span>
                                            </div>
                                            <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded">{f.confidence}%</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Risks & Actions */}
                        <div className="space-y-6">
                            <div>
                                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Identified Risks</h4>
                                <div className="flex flex-wrap gap-2">
                                    {(analysisResult.risks || []).map((r, i) => (
                                        <div key={i} className="flex items-center gap-2 text-sm font-medium text-red-700 bg-red-50 px-3 py-2 rounded-lg border border-red-100">
                                            <AlertTriangle className="w-4 h-4" />
                                            {r}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Suggested Actions</h4>
                                <div className="space-y-2">
                                    {(analysisResult.actions || []).map((a, i) => (
                                        <div key={i} className="flex items-center gap-3 text-sm text-green-800 bg-green-50 px-4 py-3 rounded-xl border border-green-100">
                                            <CheckCircle className="w-5 h-5 shrink-0" />
                                            <span className="font-medium">{a}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Records;
