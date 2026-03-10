import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Activity, Pill, Clock, Thermometer, Heart } from 'lucide-react';
import ClinicalActions from './ClinicalActions';
import AIReportAnalysis from './AIReportAnalysis';
import TwilioComm from './TwilioComm';
import MapComponent from '../shared/MapComponent';
import { useAuth } from '../../contexts/AuthContext';
import useGeolocation from '../../hooks/useGeolocation';
import { doctorService } from '../../services/api';
import { MapPin } from 'lucide-react';
import api from '../../services/api';

const PatientSummary = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const { location: currentPos } = useGeolocation();
    const navigate = useNavigate();
    const [patient, setPatient] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPatientData = async () => {
            try {
                const [userData, profileData, recordsData, prescriptionsData] = await Promise.all([
                    doctorService.getPatientById(id),
                    doctorService.getPatientProfile(id),
                    doctorService.getPatientRecords(id),
                    doctorService.getPatientPrescriptions(id)
                ]);

                setPatient({
                    ...userData,
                    vitals: {
                        bloodPressure: profileData.blood_pressure || '120/80',
                        heartRate: profileData.heart_rate || 72,
                        temperature: profileData.temperature || 98.6
                    },
                    age: profileData.age,
                    bloodType: profileData.blood_group,
                    medications: prescriptionsData.map(p => ({
                        name: p.medication_name,
                        dosage: p.dosage,
                        frequency: p.frequency,
                        daysLeft: 14
                    })),
                    history: recordsData.map(r => ({
                        title: r.title,
                        date: new Date(r.date).toLocaleDateString(),
                        type: r.type
                    })),
                    latitude: userData.latitude,
                    longitude: userData.longitude
                });
            } catch (error) {
                console.error("Error fetching patient", error);
            } finally {
                setLoading(false);
            }
        };

        fetchPatientData();
    }, [id]);

    if (loading) return <div className="p-8 flex items-center justify-center">Loading...</div>;
    if (!patient) return <div className="p-8 text-center text-red-500">Patient not found</div>;

    return (
        <div className="min-h-screen bg-gray-50 pb-24">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 md:px-6 py-3">
                    <div className="flex items-center gap-6">
                        <button onClick={() => navigate('/doctor/dashboard')} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                            <ArrowLeft className="w-5 h-5 text-gray-600" />
                        </button>

                        <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-600 font-bold text-lg">
                            {patient.name.charAt(0)}
                        </div>

                        <div className="flex-1">
                            <h1 className="text-xl font-bold text-gray-900">{patient.name}</h1>
                            <div className="flex items-center gap-3 text-sm text-gray-500">
                                <span>{patient.age} Years</span>
                                <span className="h-1 w-1 bg-gray-300 rounded-full"></span>
                                <span className="text-red-600 font-medium bg-red-50 px-2 py-0.5 rounded">Blood: {patient.bloodType}</span>
                            </div>
                        </div>

                        {/* Twilio Call & SMS */}
                        <TwilioComm patient={{ id: patient.id, name: patient.name, phone: patient.phone || '' }} />
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 md:px-6 py-4 md:py-6 space-y-6">
                {/* 3-Column Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* Vitals Column */}
                    <div className="space-y-4">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <Activity className="w-5 h-5 text-blue-500" /> Vitals
                        </h3>
                        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                            <div className="flex items-center justify-between p-3 bg-red-50 rounded-xl border border-red-100">
                                <div className="flex items-center gap-3">
                                    <Heart className="w-5 h-5 text-red-500" />
                                    <span className="text-sm font-medium text-gray-700">Heart Rate</span>
                                </div>
                                <span className="text-lg font-bold text-gray-900">{patient.vitals.heartRate} <span className="text-xs font-normal text-gray-500">bpm</span></span>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-xl border border-blue-100">
                                <div className="flex items-center gap-3">
                                    <Activity className="w-5 h-5 text-blue-500" />
                                    <span className="text-sm font-medium text-gray-700">Blood Pressure</span>
                                </div>
                                <span className="text-lg font-bold text-gray-900">{patient.vitals.bloodPressure}</span>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-xl border border-orange-100">
                                <div className="flex items-center gap-3">
                                    <Thermometer className="w-5 h-5 text-orange-500" />
                                    <span className="text-sm font-medium text-gray-700">Temperature</span>
                                </div>
                                <span className="text-lg font-bold text-gray-900">{patient.vitals.temperature}°F</span>
                            </div>
                        </div>
                    </div>

                    {/* Prescriptions Column */}
                    <div className="space-y-4">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <Pill className="w-5 h-5 text-green-500" /> Active Prescriptions
                        </h3>
                        <div className="space-y-3">
                            {patient.medications.map((med, idx) => (
                                <div key={idx} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                                    <div className="h-10 w-10 rounded-full bg-green-50 flex items-center justify-center text-green-600 shrink-0">
                                        <Pill className="w-5 h-5" />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-bold text-gray-900">{med.name}</h4>
                                        <p className="text-xs text-gray-500">{med.dosage} • {med.frequency}</p>
                                    </div>
                                    <span className="text-xs font-medium bg-gray-100 px-2 py-1 rounded text-gray-600">
                                        {med.daysLeft} days left
                                    </span>
                                </div>
                            ))}
                            <button className="w-full py-2 border-2 border-dashed border-gray-200 rounded-xl text-xs font-bold text-gray-400 hover:border-blue-500 hover:text-blue-600 transition-all">
                                + Add New
                            </button>
                        </div>
                    </div>

                    {/* History Column */}
                    <div className="space-y-4">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <Clock className="w-5 h-5 text-purple-500" /> Recent History
                        </h3>
                        <div className="bg-white p-2 rounded-2xl border border-gray-100 shadow-sm">
                            {(patient.recentActivities || patient.history).slice(0, 4).map((item, idx) => (
                                <div key={idx} className="flex gap-4 p-3 hover:bg-gray-50 rounded-xl transition-colors">
                                    <div className={`h-2 w-2 mt-2 rounded-full shrink-0 
                                        ${item.type === 'appointment' || item.type === 'Visit' ? 'bg-blue-500' :
                                            item.type === 'lab' || item.type === 'Lab' ? 'bg-purple-500' : 'bg-green-500'}`}>
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-gray-900">{item.title}</p>
                                        <p className="text-xs text-gray-500">{item.date}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Patient & Doctor Location Map */}
                <div className="bg-white rounded-[1.5rem] border border-gray-100 p-4 shadow-sm">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                            <MapPin className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gray-900 tracking-tight">Location Overview</h3>
                            <p className="text-xs text-gray-500 font-medium tracking-tight">Tracking patient and your current location</p>
                        </div>
                    </div>
                    <MapComponent
                        markers={[
                            {
                                id: patient.id,
                                lat: patient.latitude || 12.9716,
                                lng: patient.longitude || 77.5946,
                                name: patient.name,
                                role: 'Patient'
                            },
                            {
                                id: user?.id,
                                lat: currentPos?.lat || user?.latitude || 12.9724,
                                lng: currentPos?.lng || user?.longitude || 77.5951,
                                name: `Dr. ${user?.name}`,
                                role: 'Doctor (You)'
                            }
                        ]}
                        height="400px"
                    />
                </div>

                {/* Clinical Actions & AI Report */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <ClinicalActions />
                    <AIReportAnalysis />
                </div>
            </main>
        </div>
    );
};

export default PatientSummary;
