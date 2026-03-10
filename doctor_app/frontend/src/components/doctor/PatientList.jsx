import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useHealth } from '../../contexts/HealthContext';
import { Search, Eye } from 'lucide-react';
import TwilioComm from './TwilioComm';

const PatientList = () => {
    const { user } = useAuth();
    const { doctorData } = useHealth();
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    const filteredPatients = doctorData.patients.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusColor = (status) => {
        switch (status.toLowerCase()) {
            case 'critical': return 'bg-red-500';
            case 'stable': return 'bg-green-500';
            case 'monitoring': return 'bg-yellow-500';
            default: return 'bg-gray-400';
        }
    };

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6 animate-fade-in">
            {/* Header & Search */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">Patient List</h1>
                    <p className="text-gray-500">Manage your assigned patients</p>
                </div>

                <div className="relative w-full md:w-96">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search patients..."
                        className="w-full pl-12 pr-4 py-2.5 rounded-2xl border border-gray-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Patient Grid (Cards not Table) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPatients.map((patient) => (
                    <div
                        key={patient.id}
                        className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 group cursor-pointer relative overflow-hidden"
                        onClick={() => navigate(`/patients/${patient.id}`)}
                    >
                        <div className="flex items-start gap-4">
                            <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center text-xl font-bold text-gray-600 group-hover:bg-blue-500/10 group-hover:text-blue-600 transition-colors">
                                {patient.name.charAt(0)}
                            </div>

                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-gray-900 group-hover:text-primary transition-colors">{patient.name}</h3>
                                <p className="text-sm text-gray-500 mb-2">Last seen: {patient.lastSeen}</p>

                                <div className="flex items-center gap-2">
                                    <span className={`h-2.5 w-2.5 rounded-full ${getStatusColor(patient.status)} animate-pulse-soft`}></span>
                                    <span className="text-xs font-medium text-gray-600 uppercase tracking-wide">{patient.status}</span>
                                </div>
                            </div>

                            <div className="flex flex-col gap-2" onClick={e => e.stopPropagation()}>
                                {/* TwilioComm: Call + SMS */}
                                <TwilioComm patient={{ id: patient.id, name: patient.name, phone: patient.phone || '' }} />
                                <button className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-blue-600 transition-colors" title="View Details"
                                    onClick={e => { e.stopPropagation(); navigate(`/patients/${patient.id}`); }}
                                >
                                    <Eye className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PatientList;
