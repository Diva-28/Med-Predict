import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Bell, Calendar, ChevronRight, FileText, MessageSquare, MapPin, Clock, TrendingUp, AlertCircle, Phone, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { patientService, appointmentService } from '../../services/api';
import MapComponent from '../shared/MapComponent';
import useGeolocation from '../../hooks/useGeolocation';

const HomeDashboard = () => {
    const { user } = useAuth();
    const { location: currentPos } = useGeolocation();
    const [activities, setActivities] = useState([]);
    const [stats, setStats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [assignedDoctor, setAssignedDoctor] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [records, prescriptions, appointments, vitals] = await Promise.all([
                    patientService.getMedicalRecords(),
                    patientService.getPrescriptions(),
                    appointmentService.getAppointments(),
                    patientService.getVitals()
                ]);

                // Map records to activities
                const recordActivities = records.map(r => ({
                    id: r.id,
                    title: r.title,
                    time: new Date(r.date).toLocaleDateString(),
                    status: r.status,
                    img: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d',
                    doctor: r.provider,
                    dept: r.type,
                    details: r.notes || r.ai_summary,
                    actionPrimary: 'View Report',
                    actionSecondary: 'Message Doctor',
                    icon: FileText
                }));

                const prescriptionActivities = prescriptions.map(p => ({
                    id: `p-${p.id}`,
                    title: `New Prescription: ${p.medication_name}`,
                    time: new Date(p.start_date).toLocaleDateString(),
                    status: p.status,
                    img: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2',
                    doctor: p.doctor_name || 'Doctor',
                    dept: 'Prescription',
                    details: `${p.medication_name} ${p.dosage} - ${p.frequency}`,
                    actionSecondary: 'Message Doctor',
                    icon: Heart
                }));

                setActivities([...recordActivities, ...prescriptionActivities].sort((a, b) => new Date(b.time) - new Date(a.time)));

                // Calculate stats
                const upcomingCount = appointments.filter(a => a.status === 'Upcoming').length;
                const activeMeds = prescriptions.filter(p => p.status === 'Active').length;

                setStats([
                    { label: 'Upcoming', value: upcomingCount, sub: 'Next: Soon', color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Unread', value: '0', sub: 'Messages', color: 'text-rose-600', bg: 'bg-rose-50' },
                    { label: 'Recent Reports', value: records.length, sub: 'Last 30 days', color: 'text-orange-600', bg: 'bg-orange-50' },
                    { label: 'Active Meds', value: activeMeds, sub: 'due today', color: 'text-teal-600', bg: 'bg-teal-50' }
                ]);

                if (appointments.length > 0) {
                    setAssignedDoctor(appointments[0]);
                }

            } catch (error) {
                console.error("Error fetching dashboard data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return <div className="p-8 flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>;
    }

    return (
        <div className="p-6 md:p-8 space-y-8 animate-fade-in max-w-7xl mx-auto">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
                        Welcome back, {user?.name}
                    </h1>
                    <p className="text-gray-500 mt-1">Here's your health overview for today.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="p-3 bg-white rounded-full shadow-sm border border-gray-200 text-gray-500 hover:text-blue-600 hover:shadow-md transition-all relative">
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-2 right-2.5 h-2 w-2 bg-rose-500 rounded-full border border-white"></span>
                    </button>
                    <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 p-0.5 shadow-lg shadow-blue-500/20">
                        <div className="h-full w-full rounded-full bg-white flex items-center justify-center text-blue-600 font-bold text-lg overflow-hidden">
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

            {/* Clinic & Dr Location Map */}
            <div className="bg-white rounded-[2.5rem] border border-gray-100 p-8 shadow-sm">
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-4 bg-blue-50 text-blue-600 rounded-3xl">
                        <MapPin className="w-8 h-8" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold text-gray-900 tracking-tight">Clinic Location</h3>
                        <p className="text-sm text-gray-500 font-medium tracking-tight">View your location and assigned doctor</p>
                    </div>
                </div>
                <MapComponent
                    markers={[
                        {
                            id: user?.id,
                            lat: currentPos?.lat || user?.latitude || 12.9716,
                            lng: currentPos?.lng || user?.longitude || 77.5946,
                            name: 'You (Patient)',
                            role: 'Current Location'
                        },
                        {
                            id: assignedDoctor?.doctor_id || 2,
                            lat: assignedDoctor?.doctor_latitude || 12.9724,
                            lng: assignedDoctor?.doctor_longitude || 77.5951,
                            name: assignedDoctor?.doctor_name || 'Dr. Emily Smith',
                            role: 'Assigned Doctor'
                        }
                    ]}
                    height="350px"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Feed */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-gray-900">Recent Activity</h2>
                        <div className="flex gap-4">
                            <button className="text-sm font-bold text-gray-400 hover:text-gray-600 flex items-center gap-1">
                                Refresh
                            </button>
                            <button className="text-sm font-bold text-blue-600 hover:underline">View Complete Health Journey</button>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {activities.map((activity) => (
                            <div key={activity.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-lg font-bold text-gray-900">{activity.title}</h3>
                                    <div className="flex items-col md:flex-row items-end md:items-center gap-2">
                                        <span className="text-xs text-gray-400 font-medium">{activity.time}</span>
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide 
                                            ${activity.status === 'Completed' ? 'bg-green-50 text-green-600' :
                                                activity.status === 'Pending' ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'}`}>
                                            {activity.status}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex gap-4">
                                    <img src={activity.img} alt={activity.doctor} className="h-14 w-14 rounded-full object-cover shadow-sm border-2 border-white ring-2 ring-gray-50" />
                                    <div>
                                        <p className="font-bold text-gray-900 text-sm">{activity.doctor} <span className="text-gray-400 font-normal mx-1">•</span> <span className="text-blue-600">{activity.dept}</span></p>
                                        <p className="text-sm text-gray-600 leading-relaxed mt-2 max-w-xl">
                                            {activity.details}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-5 pt-4 flex gap-3">
                                    <button className="text-sm text-gray-400 font-medium hover:text-gray-600">Show More</button>
                                    <div className="flex-1"></div>
                                    {activity.actionPrimary && (
                                        <button className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20 btn-interaction">
                                            <FileText className="w-4 h-4" /> {activity.actionPrimary}
                                        </button>
                                    )}
                                    <button className="flex items-center gap-2 px-5 py-2.5 bg-gray-50 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-100 transition-colors btn-interaction">
                                        <MessageSquare className="w-4 h-4" /> {activity.actionSecondary}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Sidebar */}
                <div className="space-y-6">
                    {/* Aura AI Card */}
                    <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-6 text-white shadow-xl shadow-indigo-500/20 relative overflow-hidden">
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <span className="bg-white/20 px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm">Aura AI Wellness Tips</span>
                                <span className="bg-pink-500 text-white px-2 py-0.5 rounded text-[10px] font-bold shadow-sm">Important</span>
                            </div>

                            <h3 className="text-xl font-bold mb-2 leading-tight">Nourish Your Heart for Healthy Blood Pressure</h3>
                            <p className="text-indigo-100 text-xs uppercase font-bold tracking-wide mb-3 flex items-center gap-1">
                                nutrition • Generated by Aura AI
                            </p>

                            <p className="text-white/90 text-sm leading-relaxed mb-6">
                                Hi Sarah! Given your excellent focus on cardiovascular health and blood pressure management, a key area to supercharge your efforts is through nutrition. Making conscious food choices can significantly support healthy blood pressure levels.
                            </p>

                            <div className="flex items-center gap-2">
                                <button className="bg-white text-indigo-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-indigo-50 transition-colors shadow-sm">
                                    Show Actions
                                </button>
                                <button className="bg-indigo-500/30 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-indigo-500/40 transition-colors">
                                    New Tip
                                </button>
                            </div>
                        </div>
                        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                        <div className="absolute bottom-[-20%] left-[-10%] w-32 h-32 bg-purple-500/20 rounded-full blur-3xl"></div>
                    </div>

                    <p className="text-[10px] text-gray-400 leading-tight px-1">
                        Tips are personalized based on your medical history, current medications, and recent health data. Always consult your doctor before making significant health changes.
                    </p>

                    {/* Quick Actions */}
                    <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
                        <h3 className="font-bold text-gray-900 mb-4">Quick Actions</h3>
                        <div className="grid grid-cols-2 gap-3">
                            <Link to="/consultation" className="p-4 bg-blue-50 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-blue-100 transition-colors group text-center">
                                <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center text-blue-600 shadow-sm group-hover:scale-110 transition-transform">
                                    <Calendar className="w-5 h-5" />
                                </div>
                                <div>
                                    <span className="block text-[11px] font-bold text-blue-800 leading-tight">Schedule<br />Consultation</span>
                                    <span className="block text-[9px] text-blue-400 mt-0.5">Book video appointment</span>
                                </div>
                            </Link>
                            <Link to="/records" className="p-4 bg-teal-50 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-teal-100 transition-colors group text-center">
                                <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center text-teal-600 shadow-sm group-hover:scale-110 transition-transform">
                                    <FileText className="w-5 h-5" />
                                </div>
                                <div>
                                    <span className="block text-[11px] font-bold text-teal-800 leading-tight">Upload<br />Records</span>
                                    <span className="block text-[9px] text-teal-400 mt-0.5">Add medical documents</span>
                                </div>
                            </Link>
                            <Link to="/timeline" className="p-4 bg-purple-50 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-purple-100 transition-colors group text-center">
                                <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center text-purple-600 shadow-sm group-hover:scale-110 transition-transform">
                                    <TrendingUp className="w-5 h-5" />
                                </div>
                                <div>
                                    <span className="block text-[11px] font-bold text-purple-800 leading-tight">Health<br />Journey</span>
                                    <span className="block text-[9px] text-purple-400 mt-0.5">View timeline</span>
                                </div>
                            </Link>
                            <Link to="/chat" className="p-4 bg-gray-50 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-gray-100 transition-colors group text-center">
                                <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center text-gray-600 shadow-sm group-hover:scale-110 transition-transform">
                                    <MessageSquare className="w-5 h-5" />
                                </div>
                                <div>
                                    <span className="block text-[11px] font-bold text-gray-800 leading-tight">Message<br />Doctor</span>
                                    <span className="block text-[9px] text-gray-400 mt-0.5">Start conversation</span>
                                </div>
                            </Link>
                        </div>
                    </div>

                    {/* Emergency Contact */}
                    <div className="bg-red-50 rounded-3xl p-6 border border-red-100">
                        <div className="flex items-start gap-4">
                            <div className="h-10 w-10 bg-red-100 rounded-full flex items-center justify-center text-red-600 shrink-0">
                                <AlertCircle className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-bold text-red-900">Emergency Contact</h3>
                                <p className="text-xs text-red-700 mt-1 leading-relaxed">
                                    For urgent medical assistance, contact emergency services immediately.
                                </p>
                                <button className="mt-3 flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-red-700 transition-colors w-full justify-center shadow-lg shadow-red-600/20">
                                    <Phone className="w-4 h-4" /> Call 911
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HomeDashboard;
