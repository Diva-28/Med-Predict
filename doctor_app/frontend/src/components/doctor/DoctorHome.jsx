import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Bell, Calendar, ChevronRight, FileText, MessageSquare, MoreHorizontal, Video, Clock, CheckCircle, Phone } from 'lucide-react';
import { doctorService, appointmentService } from '../../services/api';

const DoctorHome = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState([]);
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDoctorData = async () => {
            try {
                const [patients, appointments] = await Promise.all([
                    doctorService.getPatients(),
                    appointmentService.getAppointments()
                ]);

                // Calculate stats
                const upcomingCount = appointments.filter(a => a.status === 'Upcoming').length;

                setStats([
                    { label: 'Total Patients', value: patients.length, sub: 'Assigned to you', color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Unread', value: '0', sub: 'Messages', color: 'text-rose-600', bg: 'bg-rose-50' },
                    { label: 'Upcoming', value: upcomingCount, sub: 'Appointments', color: 'text-orange-600', bg: 'bg-orange-50' },
                    { label: 'Requests', value: '0', sub: 'Pending', color: 'text-teal-600', bg: 'bg-teal-50' }
                ]);

                // Map appointments to activities
                const appointmentActivities = appointments.map(a => ({
                    id: a.id,
                    patient: a.patient_name || 'Patient',
                    action: 'Upcoming Appointment',
                    time: new Date(a.date_time).toLocaleString(),
                    status: a.status,
                    img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2',
                    details: `${a.type} consultation scheduled.`,
                    type: 'appointment'
                }));

                setActivities(appointmentActivities.slice(0, 4));
            } catch (error) {
                console.error("Error fetching doctor dashboard", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDoctorData();
    }, []);

    if (loading) {
        return <div className="p-8 flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>;
    }

    return (
        <div className="p-4 md:p-6 space-y-6 animate-fade-in max-w-7xl mx-auto">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
                        Welcome back, {user?.name}
                    </h1>
                    <p className="text-gray-500 mt-1">Here's your schedule overview for today.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="p-3 bg-white rounded-full shadow-sm border border-gray-200 text-gray-500 hover:text-blue-600 hover:shadow-md transition-all relative">
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-2 right-2.5 h-2 w-2 bg-rose-500 rounded-full border border-white"></span>
                    </button>
                    <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 p-0.5 shadow-lg shadow-blue-500/20">
                        <div className="h-full w-full rounded-full bg-white flex items-center justify-center overflow-hidden font-bold text-blue-600">
                            {user?.name.charAt(0)}
                        </div>
                    </div>
                </div>
            </header>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {stats.map((stat, idx) => (
                    <div key={idx} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all card-hover group cursor-pointer">
                        <p className="text-gray-500 text-sm font-medium mb-2">{stat.label}</p>
                        <div className="flex items-baseline gap-1">
                            <h3 className={`text-3xl font-bold ${stat.color}`}>{stat.value}</h3>
                        </div>
                        <p className="text-xs text-gray-400 mt-2 flex items-center gap-1 group-hover:text-gray-600 transition-colors">
                            {idx === 0 && <Clock className="w-3 h-3" />}
                            {stat.sub}
                        </p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Feed */}
                <div className="lg:col-span-2 space-y-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-gray-900">Recent Activity</h2>
                        <button className="text-sm text-blue-600 font-bold hover:underline">View All</button>
                    </div>

                    <div className="space-y-4">
                        {activities.map((activity) => (
                            <div key={activity.id} className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-2">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide 
                                            ${activity.status === 'Completed' ? 'bg-green-50 text-green-600' :
                                                activity.status === 'Pending' ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'}`}>
                                            {activity.status}
                                        </span>
                                        <span className="text-xs text-gray-400 font-medium">• {activity.time}</span>
                                    </div>
                                    <button className="text-gray-300 hover:text-gray-600">
                                        <MoreHorizontal className="w-5 h-5" />
                                    </button>
                                </div>

                                <div className="flex gap-4">
                                    <img src={activity.img} alt={activity.patient} className="h-12 w-12 rounded-xl object-cover shadow-sm" />
                                    <div>
                                        <h3 className="font-bold text-gray-900 text-lg leading-tight mb-1">{activity.patient}</h3>
                                        <p className="text-gray-500 text-xs font-bold uppercase tracking-wide mb-2">{activity.action}</p>
                                        <p className="text-sm text-gray-600 leading-relaxed max-w-lg">
                                            {activity.details}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-5 pt-4 border-t border-gray-50 flex gap-3">
                                    {activity.type === 'report' && (
                                        <button className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-xl text-sm font-bold hover:bg-blue-100 transition-colors">
                                            <FileText className="w-4 h-4" /> View Report
                                        </button>
                                    )}
                                    <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-100 transition-colors">
                                        <MessageSquare className="w-4 h-4" /> Message
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Sidebar */}
                <div className="space-y-6">
                    {/* Clinical Insights Card */}
                    <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-6 text-white shadow-xl shadow-indigo-500/20 relative overflow-hidden">
                        <div className="relative z-10">
                            <div className="flex items-center gap-2 mb-4">
                                <span className="bg-white/20 px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm">Clinical Insight</span>
                            </div>
                            <h3 className="text-lg font-bold mb-2">Flu Season Alert</h3>
                            <p className="text-indigo-100 text-sm leading-relaxed mb-4">
                                Local data indicates a 15% spike in influenza cases. Recommend varied scheduling for immunocompromised patients.
                            </p>
                            <div className="flex items-center gap-2 text-xs font-medium text-white/80">
                                <div className="h-2 w-2 bg-green-400 rounded-full"></div>
                                Generated by Aura AI
                            </div>
                        </div>
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
                        <h3 className="font-bold text-gray-900 mb-4">Quick Actions</h3>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => navigate('/patients')}
                                className="p-4 bg-blue-50 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-blue-100 transition-colors group"
                            >
                                <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center text-blue-600 shadow-sm group-hover:scale-110 transition-transform">
                                    <FileText className="w-5 h-5" />
                                </div>
                                <span className="text-[11px] font-bold text-blue-800 text-center leading-tight">Patient<br />Records</span>
                            </button>
                            <button
                                onClick={() => navigate('/consultations')}
                                className="p-4 bg-purple-50 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-purple-100 transition-colors group"
                            >
                                <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center text-purple-600 shadow-sm group-hover:scale-110 transition-transform">
                                    <Calendar className="w-5 h-5" />
                                </div>
                                <span className="text-[11px] font-bold text-purple-800 text-center leading-tight">Check<br />Schedule</span>
                            </button>
                            <button
                                onClick={() => navigate('/communications')}
                                className="p-4 bg-blue-50 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-blue-100 transition-colors group"
                            >
                                <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center text-blue-600 shadow-sm group-hover:scale-110 transition-transform">
                                    <Phone className="w-5 h-5" />
                                </div>
                                <span className="text-[11px] font-bold text-blue-800 text-center leading-tight">Call &amp;<br />SMS</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DoctorHome;
