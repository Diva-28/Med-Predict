import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { User, Bell, Shield, Heart, Edit2, Plus, X, ChevronRight } from 'lucide-react';
import { patientService } from '../../services/api';

const Profile = () => {
    const { user, logout } = useAuth();
    const [profileData, setProfileData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notificationsData, setNotificationsData] = useState({
        appointments: true,
        medications: true,
        updates: false
    });

    const [emergencyContacts, setEmergencyContacts] = useState([
        { name: 'Michael Johnson', relation: 'Spouse', phone: '+1 (555) 123-4567' }
    ]);

    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        dob: '',
    });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await patientService.getProfile();
                setProfileData(response);
                setFormData({
                    name: user?.name || '',
                    phone: user?.phone || '',
                    dob: response.dob || ''
                });
            } catch (error) {
                console.error("Error fetching profile", error);
            } finally {
                setLoading(false);
            }
        };
        if (user?.role === 'patient') {
            fetchProfile();
        } else {
            setLoading(false);
        }
    }, [user]);

    const handleSave = async () => {
        try {
            await patientService.updateProfile(
                { dob: formData.dob },
                { name: formData.name, phone: formData.phone }
            );
            alert("Profile updated successfully!");
        } catch (error) {
            console.error("Save failed", error);
            alert("Failed to save changes.");
        }
    };

    const toggleNotification = (key) => {
        setNotificationsData(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const removeContact = (idx) => {
        setEmergencyContacts(prev => prev.filter((_, i) => i !== idx));
    };

    if (loading) return <div className="p-8 text-center text-gray-500 font-bold">Loading your profile...</div>;

    return (
        <div className="max-w-3xl mx-auto space-y-8 animate-fade-in pb-10">
            {/* Header */}
            <div className="flex items-center gap-6">
                <div className="relative">
                    <div className="h-24 w-24 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white text-3xl font-bold shadow-xl shadow-primary/20 ring-4 ring-white">
                        {user?.name.charAt(0)}
                    </div>
                    <button className="absolute bottom-0 right-0 p-2 bg-white rounded-full shadow-md border border-gray-100 hover:text-primary transition-colors">
                        <Edit2 className="w-4 h-4" />
                    </button>
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">{user?.name}</h1>
                    <p className="text-gray-500">{user?.role} Account • ID: #UID-{user?.id}</p>
                </div>
            </div>

            {/* Profile Form */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 space-y-8">
                <section className="space-y-6">
                    <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                        <User className="w-5 h-5 text-gray-400" />
                        <h2 className="text-lg font-bold text-gray-900">Personal Information</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-500 block">Full Name</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="input-field"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-500 block">Email Address</label>
                            <input type="email" defaultValue={user?.email} className="input-field" disabled />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-500 block">Phone Number</label>
                            <input
                                type="tel"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                className="input-field"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-500 block">Date of Birth</label>
                            <input
                                type="date"
                                value={formData.dob}
                                onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                                className="input-field"
                            />
                        </div>
                    </div>
                </section>

                {/* Emergency Contacts */}
                <section className="space-y-6">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                        <div className="flex items-center gap-2">
                            <Heart className="w-5 h-5 text-gray-400" />
                            <h2 className="text-lg font-bold text-gray-900">Emergency Contacts</h2>
                        </div>
                        <button className="text-sm text-primary font-bold flex items-center gap-1 hover:underline">
                            <Plus className="w-4 h-4" /> Add
                        </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {emergencyContacts.map((contact, idx) => (
                            <div key={idx} className="bg-gray-50 p-4 rounded-xl border border-gray-200 relative group">
                                <button
                                    onClick={() => removeContact(idx)}
                                    className="absolute top-2 right-2 p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                                <h3 className="font-bold text-gray-900">{contact.name}</h3>
                                <p className="text-xs text-gray-500 mb-2">{contact.relation}</p>
                                <p className="text-sm text-gray-700 font-mono">{contact.phone}</p>
                            </div>
                        ))}
                        <button className="border-2 border-dashed border-gray-200 rounded-xl p-4 flex flex-col items-center justify-center text-gray-400 hover:border-primary hover:text-primary hover:bg-blue-50 transition-all">
                            <Plus className="w-6 h-6 mb-1" />
                            <span className="text-xs font-bold uppercase">Add New Contact</span>
                        </button>
                    </div>
                </section>

                {/* Notifications */}
                <section className="space-y-6">
                    <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                        <Bell className="w-5 h-5 text-gray-400" />
                        <h2 className="text-lg font-bold text-gray-900">Notifications</h2>
                    </div>
                    <div className="space-y-4">
                        {Object.entries(notificationsData).map(([key, value]) => (
                            <div key={key} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors">
                                <span className="text-sm font-medium text-gray-700 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                                <button
                                    onClick={() => toggleNotification(key)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${value ? 'bg-primary' : 'bg-gray-200'}`}
                                >
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${value ? 'translate-x-6' : 'translate-x-1'}`} />
                                </button>
                            </div>
                        ))}
                    </div>
                </section>

                <div className="pt-8 flex justify-end gap-3">
                    <button onClick={logout} className="px-6 py-2 border border-gray-200 rounded-xl font-bold text-gray-600 hover:bg-gray-50 hover:text-red-500 transition-colors">
                        Sign Out
                    </button>
                    <button onClick={handleSave} className="px-8 py-2 bg-primary text-white rounded-xl font-bold hover:bg-primary-hover shadow-lg shadow-primary/20 btn-interaction">
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Profile;
