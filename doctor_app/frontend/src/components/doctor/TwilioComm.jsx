import React, { useState, useRef, useEffect } from 'react';
import { Phone, MessageSquare, X, Send, PhoneCall, PhoneOff, CheckCircle, AlertCircle, Loader } from 'lucide-react';

const API_BASE = 'http://localhost:8001';

// ─── Helper ──────────────────────────────────────────────────────────────────
const authHeader = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
};

// ─── Status badge ─────────────────────────────────────────────────────────────
const StatusBadge = ({ type, message }) => {
    if (!message) return null;
    const isSuccess = type === 'success';
    return (
        <div className={`flex items-center gap-2 p-3 rounded-xl text-sm font-medium animate-fade-in
            ${isSuccess ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {isSuccess
                ? <CheckCircle className="w-4 h-4 shrink-0" />
                : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{message}</span>
        </div>
    );
};

// ─── SMS Panel ────────────────────────────────────────────────────────────────
const SMSPanel = ({ patient, onClose }) => {
    const [phone, setPhone] = useState(patient?.phone || '');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState({ type: '', message: '' });

    const presets = [
        `Your appointment is confirmed. Please arrive 10 minutes early.`,
        `Please remember to take your prescribed medication as directed.`,
        `Your test results are ready. Please schedule a follow-up visit.`,
        `Reminder: You have an appointment scheduled with Dr. ${patient?.doctorName || 'your doctor'} soon.`,
    ];

    const handleSend = async () => {
        if (!phone.trim() || !message.trim()) {
            setFeedback({ type: 'error', message: 'Phone number and message are required.' });
            return;
        }
        setLoading(true);
        setFeedback({ type: '', message: '' });
        try {
            const res = await fetch(`${API_BASE}/twilio/send-sms`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...authHeader() },
                body: JSON.stringify({
                    to_number: phone.trim(),
                    message: message.trim(),
                    patient_name: patient?.name || '',
                }),
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setFeedback({ type: 'success', message: `✓ SMS delivered to ${patient?.name || phone}` });
                setMessage('');
            } else {
                setFeedback({ type: 'error', message: data.detail || 'Failed to send SMS.' });
            }
        } catch {
            setFeedback({ type: 'error', message: 'Network error – could not reach server.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-4">
            {/* Phone */}
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                    Patient Phone Number (E.164)
                </label>
                <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+919876543210"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                />
                <p className="text-[11px] text-gray-400 mt-1">Include country code, e.g. +91 for India</p>
            </div>

            {/* Quick presets */}
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Quick Templates</label>
                <div className="flex flex-wrap gap-2">
                    {presets.map((p, i) => (
                        <button
                            key={i}
                            onClick={() => setMessage(p)}
                            className="text-xs px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                        >
                            Template {i + 1}
                        </button>
                    ))}
                </div>
            </div>

            {/* Message */}
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                    Message <span className="text-gray-400 normal-case font-normal">({message.length}/160)</span>
                </label>
                <textarea
                    rows={4}
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder="Type your message to the patient..."
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
                />
            </div>

            <StatusBadge {...feedback} />

            <button
                onClick={handleSend}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-500/25 hover:from-blue-700 hover:to-blue-600 disabled:opacity-60 transition-all"
            >
                {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {loading ? 'Sending...' : 'Send SMS'}
            </button>
        </div>
    );
};

// ─── Call Panel ───────────────────────────────────────────────────────────────
const CallPanel = ({ patient, onClose }) => {
    const [phone, setPhone] = useState(patient?.phone || '');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [callSid, setCallSid] = useState(null);
    const [callStatus, setCallStatus] = useState('');
    const [feedback, setFeedback] = useState({ type: '', message: '' });
    const pollRef = useRef(null);

    const presets = [
        `Please remember to take your medication as prescribed.`,
        `Your appointment is scheduled. Please arrive on time.`,
        `Your lab results are ready. Please contact the clinic for details.`,
        `This is a follow-up regarding your recent visit. Please call the clinic.`,
    ];

    // Poll call status every 5 seconds
    useEffect(() => {
        if (!callSid) return;
        const poll = async () => {
            try {
                const res = await fetch(`${API_BASE}/twilio/call-status/${callSid}`, {
                    headers: authHeader()
                });
                if (res.ok) {
                    const data = await res.json();
                    setCallStatus(data.status);
                    if (['completed', 'failed', 'busy', 'no-answer', 'canceled'].includes(data.status)) {
                        clearInterval(pollRef.current);
                    }
                }
            } catch {
                clearInterval(pollRef.current);
            }
        };
        poll();
        pollRef.current = setInterval(poll, 5000);
        return () => clearInterval(pollRef.current);
    }, [callSid]);

    const handleCall = async () => {
        if (!phone.trim() || !message.trim()) {
            setFeedback({ type: 'error', message: 'Phone number and spoken message are required.' });
            return;
        }
        setLoading(true);
        setFeedback({ type: '', message: '' });
        setCallSid(null);
        setCallStatus('');
        try {
            const res = await fetch(`${API_BASE}/twilio/make-call`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...authHeader() },
                body: JSON.stringify({
                    to_number: phone.trim(),
                    message: message.trim(),
                    patient_name: patient?.name || '',
                }),
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setCallSid(data.sid);
                setCallStatus(data.status);
                setFeedback({ type: 'success', message: `✓ Call initiated to ${patient?.name || phone}` });
            } else {
                setFeedback({ type: 'error', message: data.detail || 'Failed to initiate call.' });
            }
        } catch {
            setFeedback({ type: 'error', message: 'Network error – could not reach server.' });
        } finally {
            setLoading(false);
        }
    };

    const statusColor = {
        queued: 'text-yellow-600 bg-yellow-50',
        ringing: 'text-blue-600 bg-blue-50',
        'in-progress': 'text-green-600 bg-green-50',
        completed: 'text-gray-600 bg-gray-100',
        failed: 'text-red-600 bg-red-50',
        busy: 'text-orange-600 bg-orange-50',
        'no-answer': 'text-orange-600 bg-orange-50',
    }[callStatus] || 'text-gray-600 bg-gray-100';

    return (
        <div className="space-y-4">
            {/* Phone */}
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                    Patient Phone Number (E.164)
                </label>
                <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+919876543210"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent"
                />
                <p className="text-[11px] text-gray-400 mt-1">Include country code, e.g. +91 for India</p>
            </div>

            {/* Quick presets */}
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Voice Message Templates</label>
                <div className="flex flex-wrap gap-2">
                    {presets.map((p, i) => (
                        <button
                            key={i}
                            onClick={() => setMessage(p)}
                            className="text-xs px-3 py-1.5 rounded-lg border border-green-200 bg-green-50 text-green-700 hover:bg-green-100 transition-colors"
                        >
                            Template {i + 1}
                        </button>
                    ))}
                </div>
            </div>

            {/* Spoken message */}
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                    Spoken Message (TTS)
                </label>
                <textarea
                    rows={4}
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder="This text will be read aloud to the patient during the call..."
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400 resize-none"
                />
            </div>

            {/* Live call status */}
            {callSid && (
                <div className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold ${statusColor} border border-current/20 animate-fade-in`}>
                    {['queued', 'ringing', 'in-progress'].includes(callStatus)
                        ? <PhoneCall className="w-4 h-4 animate-pulse" />
                        : <PhoneOff className="w-4 h-4" />}
                    Call status: <span className="capitalize">{callStatus || 'Connecting…'}</span>
                </div>
            )}

            <StatusBadge {...feedback} />

            <button
                onClick={handleCall}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-green-600 to-emerald-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-green-500/25 hover:from-green-700 hover:to-emerald-600 disabled:opacity-60 transition-all"
            >
                {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Phone className="w-4 h-4" />}
                {loading ? 'Calling...' : 'Start Voice Call'}
            </button>
        </div>
    );
};


// ─── Main TwilioComm Component ────────────────────────────────────────────────
/**
 * Usage:
 *   <TwilioComm patient={{ id, name, phone }} />
 *
 *  Renders a floating action group (Call + SMS buttons) that opens a modal.
 */
const TwilioComm = ({ patient }) => {
    const [open, setOpen] = useState(false);
    const [tab, setTab] = useState('sms'); // 'sms' | 'call'

    return (
        <>
            {/* Floating buttons */}
            <div className="flex items-center gap-2">
                <button
                    id={`btn-call-${patient?.id}`}
                    onClick={() => { setTab('call'); setOpen(true); }}
                    className="flex items-center gap-1.5 px-3 py-2 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 rounded-xl text-xs font-bold transition-all hover:shadow-md"
                    title="Voice Call Patient"
                >
                    <Phone className="w-3.5 h-3.5" />
                    Call
                </button>
                <button
                    id={`btn-sms-${patient?.id}`}
                    onClick={() => { setTab('sms'); setOpen(true); }}
                    className="flex items-center gap-1.5 px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-xl text-xs font-bold transition-all hover:shadow-md"
                    title="Send SMS to Patient"
                >
                    <MessageSquare className="w-3.5 h-3.5" />
                    SMS
                </button>
            </div>

            {/* Modal overlay */}
            {open && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
                    onClick={e => { if (e.target === e.currentTarget) setOpen(false); }}
                >
                    <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-slide-up">
                        {/* Modal header */}
                        <div className="bg-gradient-to-r from-blue-600 to-green-500 p-5 flex items-center justify-between">
                            <div>
                                <h2 className="text-white font-bold text-lg">
                                    Contact {patient?.name || 'Patient'}
                                </h2>
                                <p className="text-white/80 text-xs mt-0.5">Send SMS or place a voice call via Twilio</p>
                            </div>
                            <button
                                onClick={() => setOpen(false)}
                                className="p-2 hover:bg-white/20 rounded-full text-white transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Tabs */}
                        <div className="flex border-b border-gray-100 bg-gray-50/50">
                            <button
                                onClick={() => setTab('sms')}
                                className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-bold border-b-2 transition-all
                                    ${tab === 'sms'
                                        ? 'border-blue-500 text-blue-600 bg-white'
                                        : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                            >
                                <MessageSquare className="w-4 h-4" /> Send SMS
                            </button>
                            <button
                                onClick={() => setTab('call')}
                                className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-bold border-b-2 transition-all
                                    ${tab === 'call'
                                        ? 'border-green-500 text-green-600 bg-white'
                                        : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                            >
                                <Phone className="w-4 h-4" /> Voice Call
                            </button>
                        </div>

                        {/* Panel body */}
                        <div className="p-6">
                            {tab === 'sms'
                                ? <SMSPanel patient={patient} onClose={() => setOpen(false)} />
                                : <CallPanel patient={patient} onClose={() => setOpen(false)} />}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default TwilioComm;
