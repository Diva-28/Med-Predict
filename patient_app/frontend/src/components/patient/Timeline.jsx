import React, { useState, useEffect } from 'react';
import {
    Calendar, Filter, Search, ChevronDown, Activity, FileText, Pill,
    Stethoscope, Syringe, Clipboard, Plus, ChevronRight, Brain
} from 'lucide-react';
import { patientService, appointmentService } from '../../services/api';

const Timeline = () => {
    const [events, setEvents] = useState([]);
    const [stats, setStats] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTimelineData = async () => {
            try {
                const [records, prescriptions, appointments] = await Promise.all([
                    patientService.getMedicalRecords(),
                    patientService.getPrescriptions(),
                    appointmentService.getAppointments()
                ]);

                // Map records to events
                const recordEvents = records.map(r => ({
                    id: `rec-${r.id}`,
                    type: r.type,
                    title: r.title,
                    date: new Date(r.date).toLocaleDateString(),
                    provider: r.provider,
                    role: r.type,
                    description: r.notes || r.ai_summary,
                    img: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d',
                    icon: r.type.includes('Lab') ? FileText : Stethoscope,
                    iconColor: r.type.includes('Lab') ? 'text-purple-600' : 'text-teal-600',
                    iconBg: r.type.includes('Lab') ? 'bg-purple-100' : 'bg-teal-100',
                }));

                const prescriptionEvents = prescriptions.map(p => ({
                    id: `pres-${p.id}`,
                    type: 'Prescription',
                    title: `Prescription: ${p.medication_name}`,
                    date: new Date(p.start_date).toLocaleDateString(),
                    provider: p.doctor_name || 'Doctor',
                    role: 'Healthcare Provider',
                    description: `Active medication: ${p.medication_name} ${p.dosage} - ${p.frequency}`,
                    img: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2',
                    icon: Pill,
                    iconColor: 'text-orange-600',
                    iconBg: 'bg-orange-100',
                }));

                const allEvents = [...recordEvents, ...prescriptionEvents].sort((a, b) => new Date(b.date) - new Date(a.date));
                setEvents(allEvents);

                setStats([
                    { label: 'Total Events', value: allEvents.length, icon: Activity, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Doctor Visits', value: records.filter(r => r.type.includes('Visit') || r.type.includes('Examination')).length, icon: Stethoscope, color: 'text-teal-600', bg: 'bg-teal-50' },
                    { label: 'Lab Reports', value: records.filter(r => r.type.includes('Lab')).length, icon: FileText, color: 'text-purple-600', bg: 'bg-purple-50' },
                    { label: 'Active Prescriptions', value: prescriptions.filter(p => p.status === 'Active').length, icon: Pill, color: 'text-orange-600', bg: 'bg-orange-50' },
                ]);

            } catch (error) {
                console.error("Error fetching timeline data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchTimelineData();
    }, []);

    if (loading) {
        return <div className="p-8 flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>;
    }

    // Mock AI Insights
    const insights = [
        {
            title: 'Consistent Preventive Care',
            desc: "You've maintained excellent adherence to preventive care appointments over the past year. Your regular checkups and screenings are helping detect potential issues early and maintain optimal health.",
            score: 94,
            related: ['rec-1'],
            color: 'teal'
        },
        {
            title: 'Vitamin D Supplementation Progress',
            desc: "Your vitamin D supplementation is addressing the mild deficiency identified in December. Based on typical response patterns, your levels should reach optimal range by the 3-month follow-up.",
            score: 87,
            related: ['rec-3'],
            color: 'orange'
        },
        {
            title: 'Strong Cardiovascular Health',
            desc: "Your recent lipid panel and blood pressure readings indicate excellent cardiovascular health. Your current lifestyle habits including regular exercise and balanced diet are effectively maintaining heart health.",
            score: 92,
            related: ['rec-1'],
            color: 'pink'
        },
        {
            title: 'Optimal Blood Work Results',
            desc: "Your complete blood count and lipid panel results are consistently within healthy ranges. This pattern suggests your body is functioning well and your current health management approach is effective.",
            score: 90,
            related: ['rec-2'],
            color: 'blue'
        }
    ];

    return (
        <div className="p-6 md:p-8 space-y-8 animate-fade-in max-w-7xl mx-auto">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Health Journey Timeline</h1>
                <p className="text-gray-500 mt-2 flex items-center gap-2">
                    <Brain className="w-4 h-4 text-purple-600" />
                    Track your complete medical history with AI-powered insights
                </p>
            </div>

            {/* Quick Actions / Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {stats.map((stat, idx) => (
                    <div key={idx} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex items-center gap-4">
                        <div className={`h-12 w-12 rounded-xl ${stat.bg} flex items-center justify-center ${stat.color} shrink-0`}>
                            <stat.icon className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-gray-500 text-xs font-bold uppercase tracking-wide">{stat.label}</p>
                            <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Timeline */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Filters */}
                    <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
                        <div className="flex items-center gap-2 w-full md:w-auto">
                            <Filter className="w-4 h-4 text-gray-400" />
                            <span className="text-sm font-bold text-gray-700">Filter Timeline</span>
                        </div>

                        <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
                            <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-600 rounded-xl text-xs font-bold whitespace-nowrap hover:bg-gray-100 border border-gray-200">
                                Event Type
                                <ChevronDown className="w-3 h-3" />
                                <span className="text-gray-900 ml-1">All Events</span>
                            </button>
                            <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-600 rounded-xl text-xs font-bold whitespace-nowrap hover:bg-gray-100 border border-gray-200">
                                Date Range
                                <ChevronDown className="w-3 h-3" />
                                <span className="text-gray-900 ml-1">All Time</span>
                            </button>
                            <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-600 rounded-xl text-xs font-bold whitespace-nowrap hover:bg-gray-100 border border-gray-200">
                                Healthcare Provider
                                <ChevronDown className="w-3 h-3" />
                                <span className="text-gray-900 ml-1">All Providers</span>
                            </button>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="flex items-center justify-between px-2">
                            <h3 className="font-bold text-gray-900 text-lg">Medical Events</h3>
                            <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-bold">6 events</span>
                        </div>

                        <div className="relative pl-8 space-y-8 before:absolute before:left-[15px] before:top-4 before:bottom-4 before:w-0.5 before:bg-gray-200">
                            {events.map((evt, idx) => (
                                <div key={evt.id} className="relative animate-fade-in" style={{ animationDelay: `${idx * 100}ms` }}>
                                    {/* Timeline Dot */}
                                    <div className={`absolute -left-[39px] top-6 h-6 w-6 rounded-full border-4 border-white shadow-sm flex items-center justify-center z-10 ${evt.iconBg} ${evt.iconColor}`}>
                                        <div className="h-2 w-2 bg-current rounded-full"></div>
                                    </div>

                                    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow group">
                                        <div className="flex flex-col md:flex-row gap-6">
                                            {/* Icon & Date (Mobile/Desktop structure) */}
                                            <div className="shrink-0 flex md:flex-col items-center md:items-start gap-4 md:gap-2">
                                                <div className={`h-12 w-12 rounded-2xl ${evt.iconBg} ${evt.iconColor} flex items-center justify-center shadow-lg shadow-gray-100`}>
                                                    <evt.icon className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <span className="block text-xs font-bold uppercase tracking-wider text-gray-400">{evt.type}</span>
                                                    <span className="block text-sm font-bold text-gray-900">{evt.date.split(' • ')[0]}</span>
                                                </div>
                                            </div>

                                            <div className="flex-1">
                                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                                                    <h4 className="text-lg font-bold text-gray-900 leading-tight">{evt.title}</h4>
                                                    <span className="text-xs font-medium text-gray-500 bg-gray-50 px-2 py-1 rounded-lg">{evt.date}</span>
                                                </div>

                                                <p className="text-gray-600 text-sm leading-relaxed mb-6 border-l-2 border-gray-100 pl-4">
                                                    {evt.description}
                                                </p>

                                                {/* Provider Card */}
                                                <div className="bg-gray-50 rounded-xl p-3 flex items-center gap-3 w-full md:w-fit pr-6 group-hover:bg-blue-50/50 transition-colors">
                                                    <img src={evt.img} alt={evt.provider} className="h-10 w-10 rounded-full object-cover shadow-sm bg-white" />
                                                    <div>
                                                        <p className="text-sm font-bold text-gray-900">{evt.provider}</p>
                                                        <p className="text-xs text-gray-500 font-medium">{evt.role}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column: AI Insights */}
                <div className="space-y-6">
                    <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden">
                        <div className="relative z-10 flex items-center gap-3 mb-6">
                            <div className="h-10 w-10 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-md">
                                <Brain className="w-6 h-6 text-purple-300" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">AI Journey Insights</h3>
                                <p className="text-xs text-indigo-300">Analysis of 6 months data</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            {insights.map((insight, idx) => (
                                <div key={idx} className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10 hover:bg-white/10 transition-colors">
                                    <div className="flex items-center justify-between mb-2">
                                        <h4 className="font-bold text-sm text-indigo-100">{insight.title}</h4>
                                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full 
                                            ${insight.score >= 90 ? 'bg-green-500/20 text-green-300' : 'bg-orange-500/20 text-orange-300'}`}>
                                            {insight.score}%
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-300 leading-relaxed mb-3">
                                        {insight.desc}
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Related:</span>
                                        <div className="flex gap-1">
                                            {insight.related.map(id => (
                                                <span key={id} className="text-[10px] font-mono bg-black/20 text-gray-400 px-1.5 py-0.5 rounded cursor-pointer hover:text-white transition-colors">
                                                    {id}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 pt-4 border-t border-white/10">
                            <p className="text-[10px] text-gray-500 leading-normal text-center">
                                These insights are AI-generated based on your medical history. Always consult with your healthcare provider for medical decisions.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Timeline;
