import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileText, MessageSquare, Video, LogOut, Activity, Bell, Menu, Calendar } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const PatientLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { logout } = useAuth();

    console.log("PatientLayout: Rendering for path", location.pathname);

    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        { icon: Activity, label: 'Health Journey', path: '/timeline' },
        { icon: FileText, label: 'Medical Records', path: '/records' },
        { icon: MessageSquare, label: 'Chat', path: '/chat', badge: 3 },
        { icon: Video, label: 'Video Call', path: '/consultation' },
        { icon: Calendar, label: 'Book Appointment', path: '/book-appointment' },
    ];

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans">
            {/* Sidebar (Desktop) */}
            <aside className="hidden md:flex flex-col w-72 bg-white border-r border-gray-100 p-6 fixed h-full z-20">
                <div className="flex items-center gap-3 mb-10 px-2">
                    <div className="h-10 w-10 bg-gradient-to-tr from-blue-600 to-blue-800 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 text-white font-bold text-xl">
                        MA
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-gray-900 tracking-tight">Med Assist</h1>
                        <p className="text-xs text-gray-500 font-medium">Patient Portal</p>
                    </div>
                </div>

                <nav className="flex-1 space-y-2">
                    {navItems.map((item) => (
                        <button
                            key={item.path}
                            onClick={() => {
                                console.log("PatientLayout: Navigating to", item.path);
                                navigate(item.path);
                            }}
                            className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all duration-300 group ${location.pathname === item.path
                                ? 'bg-blue-50 text-blue-700 font-bold shadow-sm'
                                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <item.icon className={`w-5 h-5 ${location.pathname === item.path ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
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
                    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-4 text-white relative overflow-hidden mb-6">
                        <div className="relative z-10">
                            <p className="text-xs text-gray-400 font-medium mb-1">Need Help?</p>
                            <p className="text-sm font-bold">Contact Support</p>
                        </div>
                        <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                    </div>

                    <button onClick={logout} className="flex items-center gap-3 text-gray-500 hover:text-red-500 transition-colors p-2 text-sm font-medium">
                        <LogOut className="w-5 h-5" />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 md:ml-72 pb-24 md:pb-0 relative">
                {/* Mobile Header */}
                <div className="md:hidden bg-white px-6 py-4 flex items-center justify-between border-b border-gray-100 sticky top-0 z-30">
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">MA</div>
                        <span className="font-bold text-gray-900">Med Assist</span>
                    </div>
                    <Bell className="w-6 h-6 text-gray-500" />
                </div>

                <Outlet />
            </main>

            {/* Mobile Bottom Navigation */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 rounded-t-3xl shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
                <nav className="flex justify-around items-center h-20 px-2 safe-area-bottom">
                    {navItems.map((item) => (
                        <button
                            key={item.path}
                            onClick={() => {
                                console.log("PatientLayout (Mobile): Navigating to", item.path);
                                navigate(item.path);
                            }}
                            className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${location.pathname === item.path ? 'text-blue-600' : 'text-gray-400 hover:text-gray-500'
                                }`}
                        >
                            <div className={`relative p-1 ${location.pathname === item.path ? '-mt-2 mb-1 transform scale-110' : ''}`}>
                                <item.icon className={`w-6 h-6 ${location.pathname === item.path ? 'fill-current' : ''}`} />
                                {item.badge && (
                                    <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full border-2 border-white"></span>
                                )}
                            </div>
                            <span className={`text-[10px] font-medium ${location.pathname === item.path ? 'opacity-100' : 'opacity-0'}`}>
                                {item.label}
                            </span>
                        </button>
                    ))}
                </nav>
            </div>
        </div>
    );
};

export default PatientLayout;
