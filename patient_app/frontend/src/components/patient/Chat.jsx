import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { geminiService } from '../../services/geminiService';
import { Send, User, Bot, Paperclip, ArrowRight, Sparkles, MoreVertical, Video } from 'lucide-react';
import { Link } from 'react-router-dom';
import { openRouterService } from '../../services/openRouterService';
import clsx from 'clsx';
const Chat = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('aura'); // 'dr' or 'aura'
    const [doctorInfo, setDoctorInfo] = useState({ name: 'Doctor' });
    const [messages, setMessages] = useState({
        aura: [
            { id: 1, sender: 'bot', text: `Hi ${user?.name.split(' ')[0]}, I'm Aura. How can I help you with your health today?`, time: '10:00 AM' }
        ],
        dr: [
            { id: 1, sender: 'bot', text: `Hello, this is your assigned healthcare provider. I've reviewed your latest charts.`, time: '09:30 AM' }
        ]
    });

    useEffect(() => {
        const fetchDoctor = async () => {
            try {
                if (user?.role === 'patient') {
                    // For now, just getting the first doctor in the system
                    // In a real app, this would be the patient's assigned doctor
                    const doctors = await doctorService.getPatients(); // Using the endpoint that returns doctors/patients
                    // (Note: getPatients in doctorService is a bit confusingly named, let's fix that if needed)
                }
            } catch (error) { }
        };
        fetchDoctor();
    }, [user]);

    const [inputText, setInputText] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, activeTab, isTyping]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputText.trim()) return;

        const newUserMessage = {
            id: Date.now(),
            sender: 'user',
            text: inputText,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages(prev => ({
            ...prev,
            [activeTab]: [...prev[activeTab], newUserMessage]
        }));

        setInputText('');

        if (activeTab === 'aura') {
            setIsTyping(true);
            const context = { role: 'patient_assistant', patientName: user?.name || 'Patient' };
            const history = messages.aura.map(m => ({ role: m.sender === 'user' ? 'user' : 'model', parts: m.text }));

            // Artificial delay for realism
            await new Promise(r => setTimeout(r, 1000));
            const aiResponseText = await geminiService.getChatResponse(newUserMessage.text, history, context);

            const botMessage = {
                id: Date.now() + 1,
                sender: 'bot',
                text: aiResponseText,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };

            setMessages(prev => ({
                ...prev,
                [activeTab]: [...prev[activeTab], botMessage]
            }));
            setIsTyping(false);
        } else if (activeTab === 'dr') {
            setIsTyping(true);

            // Extract previous history for Doctor tab
            const history = messages.dr;

            // Get your open router key from env or put a string here temporarily
            // e.g. import.meta.env.VITE_OPENROUTER_API_KEY
            const API_KEY = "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";

            const aiProviderResponse = await openRouterService.getChatResponse(inputText, history, API_KEY);

            const providerMessage = {
                id: Date.now() + 1,
                sender: 'bot',
                text: aiProviderResponse,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };

            setMessages(prev => ({
                ...prev,
                [activeTab]: [...prev[activeTab], providerMessage]
            }));
            setIsTyping(false);
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-140px)] max-w-4xl mx-auto bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
            {/* Header with Switcher */}
            <div className="px-6 py-4 bg-white border-b border-gray-100 flex items-center justify-between">
                <div className="bg-gray-100/80 p-1 rounded-xl flex items-center">
                    <button
                        onClick={() => setActiveTab('dr')}
                        className={clsx(
                            "px-4 py-2 rounded-lg text-sm font-bold transition-all duration-200 flex items-center gap-2",
                            activeTab === 'dr' ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
                        )}
                    >
                        👨‍⚕️ Provider
                    </button>
                    <button
                        onClick={() => setActiveTab('aura')}
                        className={clsx(
                            "px-4 py-2 rounded-lg text-sm font-bold transition-all duration-200 flex items-center gap-2",
                            activeTab === 'aura' ? "bg-white text-purple-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                        )}
                    >
                        <Bot className="w-4 h-4" /> Aura AI
                    </button>
                </div>
                <div className="flex items-center gap-1">
                    {activeTab === 'dr' && (
                        <Link
                            to="/consultation"
                            className="p-2 hover:bg-blue-50 text-blue-600 rounded-full transition-all group"
                            title="Start Video Consultation"
                        >
                            <Video className="w-5 h-5 group-hover:scale-110" />
                        </Link>
                    )}
                    <button className="p-2 hover:bg-gray-50 rounded-full text-gray-400">
                        <MoreVertical className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/30">
                {messages[activeTab].map((msg) => (
                    <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`flex max-w-[75%] gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                            {/* Avatar */}
                            <div className={`h-8 w-8 rounded-full flex-shrink-0 flex items-center justify-center shadow-sm mt-auto ${msg.sender === 'user' ? 'bg-primary text-white' :
                                activeTab === 'aura' ? 'bg-gradient-to-tr from-purple-500 to-indigo-600 text-white' : 'bg-gray-200 text-gray-600'
                                }`}>
                                {msg.sender === 'user' ? <User className="w-4 h-4" /> : activeTab === 'aura' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                            </div>

                            <div className={`space-y-1 ${msg.sender === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
                                <div className={clsx(
                                    "px-5 py-3.5 rounded-2xl text-sm leading-relaxed shadow-sm",
                                    msg.sender === 'user'
                                        ? "bg-primary text-white rounded-br-none"
                                        : "bg-white text-gray-800 border border-gray-100 rounded-bl-none"
                                )}>
                                    {msg.text}
                                </div>
                                <span className="text-[10px] text-gray-400 font-medium px-1">{msg.time}</span>
                            </div>
                        </div>
                    </div>
                ))}

                {isTyping && activeTab === 'aura' && (
                    <div className="flex justify-start">
                        <div className="flex max-w-[80%] gap-3">
                            <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-600 text-white flex-shrink-0 flex items-center justify-center mt-auto">
                                <Bot className="w-4 h-4" />
                            </div>
                            <div className="bg-white border border-gray-100 px-4 py-3 rounded-2xl rounded-bl-none flex items-center gap-1.5 shadow-sm">
                                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                            </div>
                        </div>
                    </div>
                )}
                {isTyping && activeTab === 'dr' && (
                    <div className="flex justify-start">
                        <div className="flex max-w-[80%] gap-3">
                            <div className="h-8 w-8 rounded-full bg-gray-200 text-gray-600 flex-shrink-0 flex items-center justify-center mt-auto">
                                <User className="w-4 h-4" />
                            </div>
                            <div className="bg-white border border-gray-100 px-4 py-3 rounded-2xl rounded-bl-none flex items-center gap-1.5 shadow-sm">
                                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-100 bg-white">
                <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-full px-2 py-2 focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
                    <button type="button" className="p-2 text-gray-400 hover:text-primary hover:bg-white rounded-full transition-all">
                        <Paperclip className="w-5 h-5" />
                    </button>
                    <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder={activeTab === 'aura' ? "Ask Aura anything..." : "Message Dr. Johnson..."}
                        className="flex-1 bg-transparent border-none text-sm focus:outline-none px-2"
                    />
                    <button
                        type="submit"
                        disabled={!inputText.trim() || isTyping}
                        className="p-2 bg-primary text-white rounded-full hover:bg-primary-hover disabled:opacity-50 disabled:scale-95 transition-all shadow-md shadow-primary/20"
                    >
                        {activeTab === 'aura' ? <Sparkles className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
                    </button>
                </div>
            </form>
        </div >
    );
};

export default Chat;
