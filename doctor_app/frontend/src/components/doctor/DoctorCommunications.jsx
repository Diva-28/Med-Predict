import React, { useState, useEffect, useRef } from 'react';
import {
    Phone, MessageSquare, Users, Search, Send, PhoneCall,
    PhoneOff, CheckCircle, AlertCircle, Loader,
    Clock, ChevronRight, Inbox, RefreshCw, ExternalLink
} from 'lucide-react';
import { doctorService } from '../../services/api';

const API_BASE = 'http://localhost:8001';

const authHeader = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
};

// ─── Status pill ───────────────────────────────────────────────────────────────
const StatusPill = ({ status }) => {
    const map = {
        queued: 'bg-yellow-50 text-yellow-700 border-yellow-200',
        ringing: 'bg-blue-50 text-blue-700 border-blue-200',
        'in-progress': 'bg-emerald-50 text-emerald-700 border-emerald-200',
        completed: 'bg-gray-100 text-gray-600 border-gray-200',
        failed: 'bg-red-50 text-red-700 border-red-200',
        busy: 'bg-orange-50 text-orange-700 border-orange-200',
        'no-answer': 'bg-orange-50 text-orange-700 border-orange-200',
    };
    return (
        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border capitalize ${map[status] || 'bg-gray-100 text-gray-500 border-gray-200'}`}>
            {['queued', 'ringing', 'in-progress'].includes(status) && (
                <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
            )}
            {status || 'unknown'}
        </span>
    );
};

// ─── Feedback banner with smart Twilio error handling ─────────────────────────
const FeedbackBanner = ({ type, msg }) => {
    if (!msg) return null;
    const ok = type === 'success';
    const isUnverified = !ok && msg.toLowerCase().includes('not verified');

    return (
        <div className={`rounded-xl text-sm font-medium animate-fade-in border overflow-hidden
            ${ok ? 'bg-emerald-50 border-emerald-200'
                : isUnverified ? 'bg-orange-50 border-orange-200'
                    : 'bg-red-50 border-red-200'}`}>
            <div className={`flex items-start gap-2.5 p-3
                ${ok ? 'text-emerald-700' : isUnverified ? 'text-orange-800' : 'text-red-700'}`}>
                {ok
                    ? <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    : <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />}
                <span className="leading-relaxed">{msg}</span>
            </div>
            {isUnverified && (
                <div className="px-3 pb-3 space-y-2">
                    <a
                        href="https://console.twilio.com/us1/develop/phone-numbers/manage/verified"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-orange-600 text-white text-xs font-bold rounded-lg hover:bg-orange-700 transition-colors"
                    >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Open Twilio Console → Verified Caller IDs
                    </a>
                    <p className="text-[11px] text-orange-600 leading-relaxed">
                        Add the patient's number there, then try again. This restriction only applies to Twilio <strong>trial</strong> accounts.
                    </p>
                </div>
            )}
        </div>
    );
};

// ─── SMS Panel ─────────────────────────────────────────────────────────────────
const SMSPanel = ({ patient }) => {
    const [phone, setPhone] = useState(patient?.phone || '');
    const [msg, setMsg] = useState('');
    const [busy, setBusy] = useState(false);
    const [fb, setFb] = useState({ type: '', msg: '' });
    const [history, setHistory] = useState([]);

    const templates = [
        'Your appointment is confirmed. Please arrive 10 minutes early.',
        'Please remember to take your prescribed medication as directed.',
        'Your lab results are ready. Please call the clinic to discuss.',
        'Reminder: Follow-up visit is scheduled. Please confirm attendance.',
    ];

    const send = async () => {
        if (!phone.trim() || !msg.trim()) {
            setFb({ type: 'error', msg: 'Both phone number and message are required.' });
            return;
        }
        setBusy(true);
        setFb({ type: '', msg: '' });
        try {
            const res = await fetch(`${API_BASE}/twilio/send-sms`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...authHeader() },
                body: JSON.stringify({
                    to_number: phone.trim(),
                    message: msg.trim(),
                    patient_name: patient?.name || ''
                }),
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setFb({ type: 'success', msg: `SMS delivered to ${patient?.name || phone}` });
                setHistory(h => [{ time: new Date().toLocaleTimeString(), text: msg, phone }, ...h.slice(0, 9)]);
                setMsg('');
            } else {
                setFb({ type: 'error', msg: data.detail || 'Failed to send SMS.' });
            }
        } catch {
            setFb({ type: 'error', msg: 'Network error – server unreachable.' });
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="space-y-5">
            {/* Phone */}
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                    Patient Phone <span className="font-normal text-gray-400">(E.164 format)</span>
                </label>
                <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="tel"
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        placeholder="+918939488465"
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
                    />
                </div>
                <p className="text-[11px] text-gray-400 mt-1">Include country code · India: +91, USA: +1 · No spaces</p>
            </div>

            {/* Templates */}
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Quick Templates</label>
                <div className="grid grid-cols-2 gap-2">
                    {templates.map((t, i) => (
                        <button
                            key={i}
                            onClick={() => setMsg(t)}
                            className="text-left text-xs p-2.5 rounded-xl border border-blue-100 bg-blue-50/60 text-blue-700 hover:bg-blue-100 transition-colors leading-snug"
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            {/* Message */}
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                    Message
                    <span className={`ml-2 font-normal normal-case ${msg.length > 140 ? 'text-orange-500' : 'text-gray-400'}`}>
                        ({msg.length}/160)
                    </span>
                </label>
                <textarea
                    rows={4}
                    value={msg}
                    onChange={e => setMsg(e.target.value)}
                    placeholder="Type your message to the patient…"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none transition-all"
                />
            </div>

            <FeedbackBanner type={fb.type} msg={fb.msg} />

            <button
                onClick={send}
                disabled={busy}
                className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-500/25 hover:from-blue-700 hover:to-blue-600 disabled:opacity-60 transition-all active:scale-[.98]"
            >
                {busy ? <Loader className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {busy ? 'Sending…' : 'Send SMS'}
            </button>

            {/* SMS history */}
            {history.length > 0 && (
                <div>
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Sent This Session</h4>
                    <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                        {history.map((h, i) => (
                            <div key={i} className="flex items-start gap-2 p-2.5 bg-gray-50 rounded-xl text-xs">
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <p className="text-gray-700 truncate">{h.text}</p>
                                    <p className="text-gray-400 mt-0.5">→ {h.phone} · {h.time}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

// ─── Call Panel ────────────────────────────────────────────────────────────────
const CallPanel = ({ patient }) => {
    const [phone, setPhone] = useState(patient?.phone || '');
    const [msg, setMsg] = useState('');
    const [busy, setBusy] = useState(false);
    const [callSid, setCallSid] = useState(null);
    const [callSt, setCallSt] = useState('');
    const [fb, setFb] = useState({ type: '', msg: '' });
    const pollRef = useRef(null);

    const templates = [
        'Please remember to take your prescribed medication as directed.',
        'Your appointment is confirmed. Please arrive on time.',
        'Your lab test results are ready. Please contact the clinic.',
        'This is a follow-up call regarding your recent visit.',
    ];

    useEffect(() => {
        if (!callSid) return;
        const poll = async () => {
            try {
                const res = await fetch(`${API_BASE}/twilio/call-status/${callSid}`, { headers: authHeader() });
                if (res.ok) {
                    const d = await res.json();
                    setCallSt(d.status);
                    if (['completed', 'failed', 'busy', 'no-answer', 'canceled'].includes(d.status)) {
                        clearInterval(pollRef.current);
                    }
                }
            } catch {
                clearInterval(pollRef.current);
            }
        };
        poll();
        pollRef.current = setInterval(poll, 4000);
        return () => clearInterval(pollRef.current);
    }, [callSid]);

    const call = async () => {
        if (!phone.trim() || !msg.trim()) {
            setFb({ type: 'error', msg: 'Phone number and spoken message are required.' });
            return;
        }
        setBusy(true);
        setFb({ type: '', msg: '' });
        setCallSid(null);
        setCallSt('');
        try {
            const res = await fetch(`${API_BASE}/twilio/make-call`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...authHeader() },
                body: JSON.stringify({
                    to_number: phone.trim(),
                    message: msg.trim(),
                    patient_name: patient?.name || ''
                }),
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setCallSid(data.sid);
                setCallSt(data.status);
                setFb({ type: 'success', msg: `Call initiated to ${patient?.name || phone}` });
            } else {
                setFb({ type: 'error', msg: data.detail || 'Failed to start call.' });
            }
        } catch {
            setFb({ type: 'error', msg: 'Network error – server unreachable.' });
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="space-y-5">
            {/* Phone */}
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                    Patient Phone <span className="font-normal text-gray-400">(E.164 format)</span>
                </label>
                <div className="relative">
                    <PhoneCall className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="tel"
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        placeholder="+918939488465"
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all"
                    />
                </div>
                <p className="text-[11px] text-gray-400 mt-1">Include country code · India: +91, USA: +1 · No spaces</p>
            </div>

            {/* Templates */}
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Voice Message Templates</label>
                <div className="grid grid-cols-2 gap-2">
                    {templates.map((t, i) => (
                        <button
                            key={i}
                            onClick={() => setMsg(t)}
                            className="text-left text-xs p-2.5 rounded-xl border border-emerald-100 bg-emerald-50/60 text-emerald-700 hover:bg-emerald-100 transition-colors leading-snug"
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            {/* Spoken message */}
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                    Spoken Message <span className="font-normal normal-case text-gray-400">(read aloud to patient)</span>
                </label>
                <textarea
                    rows={4}
                    value={msg}
                    onChange={e => setMsg(e.target.value)}
                    placeholder="This text will be read aloud to the patient when they answer…"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none transition-all"
                />
            </div>

            {/* Live call status */}
            {callSid && (
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-200 animate-fade-in">
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                        {['queued', 'ringing', 'in-progress'].includes(callSt)
                            ? <PhoneCall className="w-4 h-4 text-emerald-500 animate-pulse" />
                            : <PhoneOff className="w-4 h-4 text-gray-400" />}
                        Live Status
                    </div>
                    <StatusPill status={callSt || 'connecting'} />
                </div>
            )}

            <FeedbackBanner type={fb.type} msg={fb.msg} />

            <button
                onClick={call}
                disabled={busy}
                className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-emerald-600 to-green-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-emerald-500/25 hover:from-emerald-700 hover:to-green-600 disabled:opacity-60 transition-all active:scale-[.98]"
            >
                {busy ? <Loader className="w-4 h-4 animate-spin" /> : <Phone className="w-4 h-4" />}
                {busy ? 'Calling…' : 'Start Voice Call'}
            </button>
        </div>
    );
};

// ─── Patient Selector Card ─────────────────────────────────────────────────────
const PatientCard = ({ p, selected, onSelect }) => (
    <button
        onClick={() => onSelect(p)}
        className={`w-full flex items-center gap-3 p-3 rounded-2xl text-left transition-all
            ${selected ? 'bg-blue-50 border border-blue-200 shadow-sm' : 'hover:bg-gray-50 border border-transparent'}`}
    >
        <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 transition-colors
            ${selected ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
            {p.name.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-900 text-sm truncate">{p.name}</p>
            <p className="text-[11px] text-gray-400 truncate">{p.email}</p>
        </div>
        {selected && <ChevronRight className="w-4 h-4 text-blue-500 shrink-0" />}
    </button>
);

// ─── Main Communications Page ─────────────────────────────────────────────────
const DoctorCommunications = () => {
    const [patients, setPatients] = useState([]);
    const [search, setSearch] = useState('');
    const [selected, setSelected] = useState(null);
    const [tab, setTab] = useState('sms');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefresh] = useState(false);

    const fetchPatients = async (showRefresh = false) => {
        if (showRefresh) setRefresh(true);
        try {
            const data = await doctorService.getPatients();
            setPatients(data);
            if (!selected && data.length > 0) setSelected(data[0]);
        } catch (e) {
            console.error('Failed to load patients', e);
        } finally {
            setLoading(false);
            setRefresh(false);
        }
    };

    useEffect(() => { fetchPatients(); }, []);

    const filtered = patients.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.email || '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-gray-50 animate-fade-in">

            {/* ── Page Header ── */}
            <div className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-20">
                <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                            <span className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-emerald-500 shadow">
                                <Phone className="w-4 h-4 text-white" />
                            </span>
                            Communications
                        </h1>
                        <p className="text-xs text-gray-500 mt-0.5">Call or send SMS to patients directly from the portal via Twilio</p>
                    </div>
                    <button
                        onClick={() => fetchPatients(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 shadow-sm transition-all"
                    >
                        <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-blue-500' : ''}`} />
                        Refresh
                    </button>
                </div>
            </div>

            {/* ── Trial Warning Banner (always visible) ── */}
            <div className="max-w-7xl mx-auto px-4 md:px-6 pt-4">
                <div className="flex items-start gap-3 p-3 bg-orange-50 border border-orange-200 rounded-2xl">
                    <div className="h-8 w-8 rounded-lg bg-orange-100 flex items-center justify-center shrink-0">
                        <Clock className="w-4 h-4 text-orange-500" />
                    </div>
                    <div className="flex-1">
                        <p className="text-sm font-bold text-orange-800">⚠️ Twilio Trial Account — Verified Numbers Only</p>
                        <p className="text-xs text-orange-700 mt-1 leading-relaxed">
                            On a free trial, calls &amp; SMS only work to phone numbers you have <strong>verified</strong> in the Twilio Console.
                            Add each patient's number before contacting them.
                        </p>
                        <a
                            href="https://console.twilio.com/us1/develop/phone-numbers/manage/verified"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 mt-2 text-xs font-bold text-orange-600 hover:text-orange-800 underline"
                        >
                            <ExternalLink className="w-3 h-3" />
                            Open Twilio → Verified Caller IDs
                        </a>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

                    {/* ── LEFT: Patient list ── */}
                    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="p-4 border-b border-gray-100">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    placeholder="Search patients…"
                                    className="w-full pl-9 pr-4 py-2.5 bg-gray-50 rounded-xl text-sm border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
                                />
                            </div>
                        </div>

                        <div className="p-3 max-h-[calc(100vh-320px)] overflow-y-auto space-y-1">
                            {loading ? (
                                <div className="flex flex-col items-center justify-center py-12 gap-3">
                                    <Loader className="w-6 h-6 animate-spin text-blue-500" />
                                    <p className="text-sm text-gray-400">Loading patients…</p>
                                </div>
                            ) : filtered.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-12 gap-2 text-gray-400">
                                    <Users className="w-8 h-8" />
                                    <p className="text-sm">No patients found</p>
                                </div>
                            ) : filtered.map(p => (
                                <PatientCard key={p.id} p={p} selected={selected?.id === p.id} onSelect={setSelected} />
                            ))}
                        </div>

                        <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/50">
                            <p className="text-[11px] text-gray-400 font-medium">
                                {filtered.length} patient{filtered.length !== 1 ? 's' : ''} listed
                            </p>
                        </div>
                    </div>

                    {/* ── RIGHT: Communication panel ── */}
                    <div className="lg:col-span-2">
                        {!selected ? (
                            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-16 flex flex-col items-center gap-4 text-center">
                                <div className="h-16 w-16 rounded-2xl bg-gray-100 flex items-center justify-center">
                                    <Inbox className="w-8 h-8 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-bold text-gray-700">Select a Patient</h3>
                                <p className="text-sm text-gray-400 max-w-xs leading-relaxed">
                                    Choose a patient from the list on the left to start a voice call or send an SMS.
                                </p>
                            </div>
                        ) : (
                            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                                {/* Patient hero */}
                                <div className="bg-gradient-to-r from-blue-600 to-indigo-500 p-4">
                                    <div className="flex items-center gap-4">
                                        <div className="h-14 w-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-2xl font-bold text-white shrink-0">
                                            {selected.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h2 className="text-xl font-bold text-white">{selected.name}</h2>
                                            <p className="text-blue-100 text-sm truncate">{selected.email}</p>
                                        </div>
                                        <div className="flex items-center gap-2 ml-auto">
                                            <button
                                                onClick={() => setTab('sms')}
                                                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-all
                                                    ${tab === 'sms' ? 'bg-white text-blue-600 shadow-md' : 'bg-white/20 text-white hover:bg-white/30'}`}
                                            >
                                                <MessageSquare className="w-4 h-4" /> SMS
                                            </button>
                                            <button
                                                onClick={() => setTab('call')}
                                                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-all
                                                    ${tab === 'call' ? 'bg-white text-emerald-600 shadow-md' : 'bg-white/20 text-white hover:bg-white/30'}`}
                                            >
                                                <Phone className="w-4 h-4" /> Call
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Tabs */}
                                <div className="flex border-b border-gray-100 bg-gray-50/40">
                                    <button
                                        onClick={() => setTab('sms')}
                                        className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-bold border-b-2 transition-all
                                            ${tab === 'sms' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-400 hover:text-gray-700'}`}
                                    >
                                        <MessageSquare className="w-4 h-4" /> Send SMS
                                    </button>
                                    <button
                                        onClick={() => setTab('call')}
                                        className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-bold border-b-2 transition-all
                                            ${tab === 'call' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-400 hover:text-gray-700'}`}
                                    >
                                        <Phone className="w-4 h-4" /> Voice Call
                                    </button>
                                </div>

                                {/* Panel */}
                                <div className="p-4">
                                    {tab === 'sms'
                                        ? <SMSPanel key={`sms-${selected.id}`} patient={selected} />
                                        : <CallPanel key={`call-${selected.id}`} patient={selected} />}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DoctorCommunications;
