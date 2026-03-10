import React, { useState, useEffect } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { Calendar, Clock, Video, MoreHorizontal, User, Bell, CheckCircle2 } from 'lucide-react';
import { appointmentService } from '../../services/api';

const DoctorConsultations = () => {
    const navigate = useNavigate();
    const { shownApptIds } = useOutletContext(); // Persistent Ref from Layout
    const [consultations, setConsultations] = useState([]);
    const [loading, setLoading] = useState(true);

    // Notification States
    const [waitingAppt, setWaitingAppt] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [showBellDropdown, setShowBellDropdown] = useState(false);
    const [badgeCount, setBadgeCount] = useState(0);

    const checkWaitingPatients = async () => {
        try {
            const appointments = await appointmentService.getAppointments();
            const waitingList = appointments.filter(a => a.status === 'WaitingForDoctor');

            setNotifications(waitingList);

            // Determine if we should show a popup
            if (waitingList.length > 0) {
                const latestWaiting = waitingList[waitingList.length - 1];
                // Use the persistent Ref from context to check if already shown
                if (shownApptIds && shownApptIds.current && !shownApptIds.current.has(latestWaiting.id)) {
                    setWaitingAppt(latestWaiting);
                    shownApptIds.current.add(latestWaiting.id);
                    setBadgeCount(prev => prev + 1);
                }
            } else {
                setWaitingAppt(null);
            }
        } catch (error) {
            console.error("Error checking for waiting patients", error);
        }
    };

    useEffect(() => {
        checkWaitingPatients();
        // Use a wrapper function for the interval to ensure we always use current context values
        const interval = setInterval(() => {
            checkWaitingPatients();
        }, 5000);
        return () => clearInterval(interval);
    }, [shownApptIds]);

    const handleBellClick = () => {
        setShowBellDropdown(!showBellDropdown);
        if (!showBellDropdown) {
            setBadgeCount(0); // Clear badge on open
        }
    };

    useEffect(() => {
        const fetchConsultations = async () => {
            try {
                const appointments = await appointmentService.getAppointments();
                const mapped = appointments.map(a => ({
                    id: a.id,
                    patient_id: a.patient_id,
                    patient: a.patient_name || "Patient",
                    type: a.type || "Video Call",
                    time: new Date(a.date_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    date: new Date(a.date_time).toLocaleDateString(),
                    status: a.status,
                    img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2",
                    details: `${a.type} discussion`
                }));
                setConsultations(mapped);
            } catch (error) {
                console.error("Error fetching consultations", error);
            } finally {
                setLoading(false);
            }
        };
        fetchConsultations();
    }, []);

    if (loading) return <div className="p-8 text-center text-gray-400 font-medium tracking-tight h-screen flex items-center justify-center">Loading schedule...</div>;

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8 animate-fade-in relative min-h-screen">
            {/* Visit Pipeline Header */}

            <header className="flex justify-between items-end mb-12 pb-6 border-b border-gray-100">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Consultations</h1>
                    <p className="text-gray-400 mt-2 font-bold tracking-tight flex items-center gap-2 uppercase text-xs">
                        <span className="block h-1 w-12 bg-blue-500 rounded-full"></span>
                        Ongoing Care Management
                    </p>
                </div>

                <div className="flex items-center gap-6">
                    {/* Notification Bell - Localized */}
                    <div className="relative">
                        <button
                            onClick={handleBellClick}
                            className={`p-4.5 rounded-2xl transition-all relative border-2 ${showBellDropdown ? 'bg-orange-50 border-orange-200 text-orange-600 ring-4 ring-orange-500/10' : 'bg-white border-transparent text-gray-400 hover:border-gray-100 hover:text-gray-600 shadow-sm'}`}
                        >
                            <Bell className={`w-8 h-8 ${badgeCount > 0 ? 'animate-[bounce_2s_infinite] text-orange-500' : ''}`} />
                            {badgeCount > 0 && (
                                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[12px] font-black h-7 w-7 rounded-full flex items-center justify-center shadow-lg border-2 border-white animate-in zoom-in-0">
                                    {badgeCount}
                                </span>
                            )}
                        </button>

                        {/* Dropdown - Precise Alignment */}
                        {showBellDropdown && (
                            <div className="absolute right-0 mt-6 w-[420px] bg-white rounded-[2.5rem] shadow-[0_32px_64px_-15px_rgba(0,0,0,0.2)] border border-gray-100 overflow-hidden z-[150] animate-in slide-in-from-top-6 duration-500">
                                <div className="p-8 border-b border-gray-50 bg-gray-50/30 flex items-center justify-between">
                                    <div className="flex flex-col">
                                        <h4 className="text-xs font-bold text-gray-900 uppercase tracking-[0.2em]">Queue Alert</h4>
                                        <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Real-time status updates</p>
                                    </div>
                                    {notifications.length > 0 && (
                                        <div className="bg-blue-600 text-white px-3 py-1.5 rounded-xl text-[10px] font-black shadow-lg shadow-blue-600/20">
                                            {notifications.length} WAITING
                                        </div>
                                    )}
                                </div>

                                {notifications.length > 0 ? (
                                    <div className="max-h-[440px] overflow-y-auto divide-y divide-gray-50 py-2">
                                        {notifications.map(n => (
                                            <div key={n.id} className="mx-4 my-2 p-5 rounded-[2rem] hover:bg-blue-50/50 transition-all flex items-center gap-6 group border border-transparent hover:border-blue-100">
                                                <div className="h-14 w-14 bg-blue-50 rounded-[1.25rem] flex items-center justify-center text-blue-600 shrink-0 group-hover:bg-white group-hover:scale-105 transition-all duration-300">
                                                    <User className="w-7 h-7" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <span className="block text-base font-bold text-gray-900 truncate tracking-tight">{n.patient_name}</span>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <div className="h-2 w-2 bg-blue-500 rounded-full animate-pulse shadow-sm shadow-blue-500/50"></div>
                                                        <span className="block text-[11px] text-gray-500 font-black uppercase tracking-widest">Awaiting Consultation</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="py-20 text-center px-10">
                                        <div className="h-24 w-24 bg-gray-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6 border border-gray-100 shadow-sm">
                                            <Bell className="w-10 h-10 text-gray-200" />
                                        </div>
                                        <p className="text-xl font-black text-gray-900 tracking-tight">Queue is empty</p>
                                        <p className="text-sm text-gray-400 mt-2 font-medium">Enjoy your break! We'll alert you when a patient connects.</p>
                                    </div>
                                )}

                                {notifications.length > 0 && (
                                    <div className="p-6 bg-white border-t border-gray-50 mt-2">
                                        <button
                                            onClick={() => setShowBellDropdown(false)}
                                            className="w-full py-4 text-xs font-black text-gray-400 uppercase tracking-widest hover:text-gray-600 transition-colors"
                                        >
                                            Minimize List
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <button className="bg-blue-600 text-white px-10 py-5 rounded-3xl font-black text-lg hover:bg-blue-700 shadow-2xl shadow-blue-600/20 transition-all active:scale-[0.98] flex items-center gap-4 group">
                        <Calendar className="w-6 h-6 group-hover:scale-110 transition-transform" />
                        Schedule New
                    </button>
                </div>
            </header>

            <div className="bg-white rounded-[3rem] border border-gray-100 shadow-2xl shadow-gray-200/40 overflow-hidden">
                <div className="p-10 border-b border-gray-50 flex items-center justify-between bg-white/50 backdrop-blur-sm">
                    <h3 className="font-bold text-xl text-gray-900 tracking-tight">Visit Pipeline</h3>
                    <div className="flex items-center gap-3 text-sm font-black text-blue-700 bg-blue-50 px-6 py-3 rounded-2xl border border-blue-100/50">
                        <Clock className="w-5 h-5" />
                        {new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                    </div>
                </div>

                <div className="divide-y divide-gray-50">
                    {consultations.length > 0 ? consultations.map((consult) => (
                        <div key={consult.id} className="p-10 hover:bg-gray-50/50 transition-all flex items-center gap-10 group relative overflow-hidden">
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-transparent group-hover:bg-blue-500 transition-colors"></div>

                            <div className="flex flex-col items-center min-w-[100px]">
                                <span className="text-2xl font-black text-gray-900 tracking-tighter">{consult.time}</span>
                                <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-1 opacity-70 italic">{consult.date}</span>
                            </div>

                            <div className="relative">
                                <div className="h-20 w-20 rounded-[2rem] overflow-hidden shadow-2xl group-hover:scale-105 transition-transform duration-700">
                                    <img src={consult.img} alt={consult.patient} className="h-full w-full object-cover" />
                                </div>
                                <div className="absolute -bottom-1 -right-1 bg-white p-1.5 rounded-2xl shadow-xl">
                                    <div className="h-4 w-4 bg-green-500 rounded-full border-[3px] border-white"></div>
                                </div>
                            </div>

                            <div className="flex-1">
                                <h4 className="font-bold text-gray-900 text-lg tracking-tight group-hover:text-blue-600 transition-colors duration-300">{consult.patient}</h4>
                                <div className="flex items-center gap-5 mt-3">
                                    <span className="text-[11px] font-black uppercase tracking-[0.15em] text-blue-700 bg-blue-50 px-4 py-2 rounded-xl flex items-center gap-2.5 border border-blue-100/50">
                                        {consult.type === 'Video Call' ? <Video className="w-4 h-4" /> : <User className="w-4 h-4" />}
                                        {consult.type}
                                    </span>
                                    <div className="h-1.5 w-1.5 bg-gray-200 rounded-full"></div>
                                    <span className="text-base text-gray-400 font-bold italic tracking-tight">{consult.details}</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-all translate-x-12 group-hover:translate-x-0 duration-500">
                                {consult.type === 'Video Call' && (
                                    <button
                                        onClick={() => {
                                            // Update status and join Jitsi
                                            appointmentService.updateStatus(consult.id, 'WaitingForDoctor');
                                            const room = `MedAssist_Consult_${consult.id}`;
                                            window.open(`https://meet.jit.si/${room}#config.prejoinPageEnabled=false`, '_blank');
                                        }}
                                        className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-2xl text-sm font-bold hover:bg-green-600 transition-all shadow-lg shadow-green-500/20"
                                    >
                                        <Video className="w-4 h-4" />
                                        Launch Visit
                                    </button>
                                )}
                                <button className="p-4 text-gray-300 hover:bg-white hover:text-gray-600 hover:shadow-sm rounded-[1.25rem] transition-all">
                                    <MoreHorizontal className="w-8 h-8" />
                                </button>
                            </div>
                        </div>
                    )) : (
                        <div className="py-32 text-center">
                            <div className="h-24 w-24 bg-gray-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 border border-gray-100 shadow-inner">
                                <Calendar className="w-12 h-12 text-gray-200" />
                            </div>
                            <p className="text-2xl font-black text-gray-900 tracking-tight">No data available</p>
                            <p className="text-gray-400 mt-2 font-medium">Your consultation feed is currently empty.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DoctorConsultations;
