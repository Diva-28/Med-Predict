import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { appointmentService } from '../../services/api';
import { Mic, MicOff, Video, VideoOff, PhoneOff, Settings, Users, MessageSquare, Calendar } from 'lucide-react';

const VideoConsultation = () => {
    const { user } = useAuth();
    const [callStarted, setCallStarted] = useState(false);
    const [currentAppointment, setCurrentAppointment] = useState(null);
    const [doctorName, setDoctorName] = useState('Doctor');
    const [isUpdating, setIsUpdating] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAppointment = async () => {
            try {
                const appointments = await appointmentService.getAppointments();
                if (appointments && appointments.length > 0) {
                    // Find the first upcoming or waiting appointment
                    const activeAppt = appointments.find(a =>
                        a.status === 'Upcoming' || a.status === 'WaitingForDoctor' || a.status === 'In-Progress'
                    ) || appointments[0];

                    setCurrentAppointment(activeAppt);
                    setDoctorName(activeAppt.doctor_name || "Doctor");
                }
            } catch (error) {
                console.error("Error fetching appointment", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAppointment();
    }, []);

    const handleJoinCall = async () => {
        if (!currentAppointment) return;

        setIsUpdating(true);
        try {
            // Update status to WaitingForDoctor to alert the doctor
            await appointmentService.updateStatus(currentAppointment.id, "WaitingForDoctor");
            setCallStarted(true);
        } catch (error) {
            console.error("Failed to update status", error);
            // Still allow joining if status update fails to prevent blocking user
            setCallStarted(true);
        } finally {
            setIsUpdating(false);
        }
    };

    if (loading) {
        return (
            <div className="h-[calc(100vh-140px)] flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    const jitsiRoom = currentAppointment ? `MedAssist_Consult_${currentAppointment.id}` : "MedAssist_Default_Consult";
    const jitsiLink = `https://meet.jit.si/${jitsiRoom}`;

    if (!callStarted) {
        return (
            <div className="h-[calc(100vh-140px)] bg-white rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center justify-center p-8 text-center animate-fade-in">
                <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 shadow-inner group transition-all duration-500 ${currentAppointment ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-300'}`}>
                    <Video className={`w-10 h-10 transition-transform ${currentAppointment ? 'group-hover:scale-110' : ''}`} />
                </div>

                <h2 className="text-3xl font-bold text-gray-900 mb-3">
                    {currentAppointment ? 'Video Consultation' : 'No Active Consultations'}
                </h2>

                <p className="text-gray-500 max-w-md mx-auto mb-8">
                    {currentAppointment
                        ? <>Your secure video consultation with <b className="text-blue-600">{doctorName}</b> is ready. Please ensure your camera and microphone are working.</>
                        : "You don't have any upcoming video consultations scheduled for today. Book a new session to connect with a doctor."
                    }
                </p>

                <div className="flex flex-col sm:flex-row gap-4 w-full max-w-xs">
                    {currentAppointment ? (
                        <button
                            onClick={handleJoinCall}
                            disabled={isUpdating}
                            className="flex-1 bg-primary text-white px-8 py-4 rounded-2xl font-bold hover:bg-primary-hover shadow-lg shadow-primary/20 transition-all transform active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                            {isUpdating ? (
                                <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
                            ) : (
                                <Video className="w-5 h-5" />
                            )}
                            Join Call Now
                        </button>
                    ) : (
                        <Link
                            to="/book-appointment"
                            className="flex-1 bg-gray-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-black shadow-lg transition-all transform active:scale-95 flex items-center justify-center gap-2"
                        >
                            <Calendar className="w-5 h-5" />
                            Book Appointment
                        </Link>
                    )}
                </div>

                <div className="mt-8 flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-gray-400">
                    <span className="flex items-center gap-2">
                        <div className={`h-1.5 w-1.5 rounded-full ${currentAppointment ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`}></div>
                        {currentAppointment ? 'System Ready' : 'Standby'}
                    </span>
                    <span className="h-4 w-px bg-gray-200"></span>
                    <span className="flex items-center gap-2">
                        End-to-End Encrypted
                    </span>
                </div>
            </div>
        );
    }

    return (
        <div className="h-[calc(100vh-140px)] bg-gray-900 rounded-2xl overflow-hidden relative flex flex-col shadow-2xl animate-fade-in border border-gray-800">
            {/* Header / Info bar */}
            <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/60 to-transparent p-6 z-20 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold shadow-lg">
                        {doctorName.charAt(0)}
                    </div>
                    <div>
                        <h4 className="text-white font-bold text-sm tracking-wide">{doctorName}</h4>
                        <p className="text-blue-300 text-[10px] font-bold uppercase tracking-widest">Active Consultation</p>
                    </div>
                </div>
                <button
                    onClick={() => setCallStarted(false)}
                    className="bg-red-500/20 hover:bg-red-500 text-red-500 hover:text-white px-4 py-2 rounded-xl text-xs font-bold transition-all border border-red-500/30 backdrop-blur-md"
                >
                    End Session
                </button>
            </div>

            {/* Jitsi Iframe */}
            <div className="flex-1 w-full h-full pt-16">
                <iframe
                    allow="camera; microphone; fullscreen; display-capture; autoplay"
                    src={`${jitsiLink}#config.prejoinPageEnabled=false&userInfo.displayName="${encodeURIComponent(user?.name || 'Patient')}"`}
                    style={{ width: '100%', height: '100%', border: '0' }}
                    title="Jitsi Video Call"
                />
            </div>
        </div>
    );
};

export default VideoConsultation;
