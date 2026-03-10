import React, { useState, useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Video, Calendar, LogOut, FileText, Bell, Phone } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { appointmentService } from '../../services/api';

const DoctorLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { logout } = useAuth();
    const shownApptIds = useRef(new Set());

    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        { icon: Users, label: 'Patient Records', path: '/patients' },
        { icon: Calendar, label: 'Consultations', path: '/consultations', badge: 3 },
        { icon: Phone, label: 'Communications', path: '/communications' },
        { icon: FileText, label: 'Scan Analysis', path: '/scan-analysis' },
    ];

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans relative">
            {/* Sidebar (Desktop) */}
            <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-100 p-5 fixed h-full z-20">
                <div className="flex items-center gap-3 mb-8 px-2">
                    <div className="h-10 w-10 bg-gradient-to-tr from-blue-500 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 text-white font-bold text-xl">
                        MA
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-gray-900 tracking-tight">Med Assist</h1>
                        <p className="text-xs text-gray-500 font-medium">Doctor Portal</p>
                    </div>
                </div>

                <nav className="flex-1 space-y-2">
                    {navItems.map((item) => (
                        <button
                            key={item.path}
                            onClick={() => navigate(item.path)}
                            className={`w-full flex items-center justify-between p-3.5 rounded-2xl transition-all duration-300 group ${location.pathname.startsWith(item.path)
                                ? 'bg-blue-50 text-blue-700 font-bold shadow-sm'
                                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <item.icon className={`w-5 h-5 ${location.pathname.startsWith(item.path) ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
                                <span>{item.label}</span>
                            </div>
                            {item.badge && (
                                <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                                    {item.badge}
                                </span>
                            )}
                        </button>
                    ))}
                </nav>

                <div className="mt-auto pt-6 border-t border-gray-100">
                    <button onClick={logout} className="flex items-center gap-3 text-gray-500 hover:text-red-500 transition-colors p-2 text-sm font-medium">
                        <LogOut className="w-5 h-5" />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 md:ml-72 pb-24 md:pb-0 relative">
                <Outlet context={{ shownApptIds }} />
            </main>

            {/* Mobile Bottom Navigation */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 rounded-t-3xl shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
                <nav className="flex justify-around items-center h-20 px-2 safe-area-bottom">
                    {navItems.map((item) => (
                        <button
                            key={item.path}
                            onClick={() => navigate(item.path)}
                            className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${location.pathname.startsWith(item.path) ? 'text-blue-600' : 'text-gray-400 hover:text-gray-500'
                                }`}
                        >
                            <div className={`relative p-1 ${location.pathname.startsWith(item.path) ? '-mt-2 mb-1 transform scale-110' : ''}`}>
                                <item.icon className={`w-6 h-6 ${location.pathname.startsWith(item.path) ? 'fill-current' : ''}`} />
                            </div>
                            <span className={`text-[10px] font-medium ${location.pathname.startsWith(item.path) ? 'opacity-100' : 'opacity-0'}`}>
                                {item.label}
                            </span>
                        </button>
                    ))}
                </nav>
            </div>
        </div>
    );
};

export default DoctorLayout;
