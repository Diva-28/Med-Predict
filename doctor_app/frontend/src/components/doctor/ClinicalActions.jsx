import React, { useState } from 'react';
import { FilePlus, Activity, PenTool, Check, Search } from 'lucide-react';

const ClinicalActions = () => {
    const [activeTab, setActiveTab] = useState('prescription'); // 'prescription', 'tests', 'notes'

    return (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">
            <div className="p-2 bg-gray-50/50 border-b border-gray-200 flex p-1">
                <button
                    onClick={() => setActiveTab('prescription')}
                    className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${activeTab === 'prescription' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                    Add Prescription
                </button>
                <button
                    onClick={() => setActiveTab('tests')}
                    className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${activeTab === 'tests' ? 'bg-white shadow-sm text-green-600' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                    Order Tests
                </button>
                <button
                    onClick={() => setActiveTab('notes')}
                    className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${activeTab === 'notes' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                    Clinical Notes
                </button>
            </div>

            <div className="p-6 flex-1">
                {activeTab === 'prescription' && (
                    <div className="space-y-4 animate-fade-in">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Drug Name</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <input type="text" placeholder="Search medication..." className="input-field pl-10" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Dosage</label>
                                <input type="text" placeholder="e.g. 10mg" className="input-field" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Frequency</label>
                                <select className="input-field">
                                    <option>Daily</option>
                                    <option>Twice Daily</option>
                                    <option>Every 8 hours</option>
                                </select>
                            </div>
                        </div>
                        <button className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-colors mt-4 btn-interaction">
                            Add Prescription
                        </button>
                    </div>
                )}

                {activeTab === 'tests' && (
                    <div className="space-y-4 animate-fade-in">
                        <div className="space-y-2">
                            {['Complete Blood Count (CBC)', 'Basic Metabolic Panel', 'Lipid Panel', 'Urinalysis'].map((test, i) => (
                                <label key={i} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:bg-gray-50 cursor-pointer">
                                    <input type="checkbox" className="w-5 h-5 rounded text-green-600 focus:ring-green-500" />
                                    <span className="font-medium text-gray-700">{test}</span>
                                </label>
                            ))}
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Urgency</label>
                            <select className="input-field">
                                <option>Routine</option>
                                <option>Urgent</option>
                                <option>STAT</option>
                            </select>
                        </div>
                        <button className="w-full bg-green-600 text-white py-3 rounded-xl font-bold shadow-lg shadow-green-600/20 hover:bg-green-700 transition-colors mt-2 btn-interaction">
                            Order Selected Tests
                        </button>
                    </div>
                )}

                {activeTab === 'notes' && (
                    <div className="space-y-4 animate-fade-in h-full flex flex-col">
                        <textarea
                            className="flex-1 w-full p-4 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-gray-200 focus:border-gray-400 resize-none min-h-[200px]"
                            placeholder="Record clinical observations, patient complaints, and assessment..."
                        ></textarea>
                        <button className="w-full bg-gray-800 text-white py-3 rounded-xl font-bold shadow-lg shadow-gray-800/20 hover:bg-gray-900 transition-colors btn-interaction">
                            Save Note
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ClinicalActions;
