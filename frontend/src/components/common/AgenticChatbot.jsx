import React, { useMemo, useState } from 'react';
import LucideIcon from './LucideIcon';

const SAFE_NOTE = 'This is only for support. Please follow your doctor\'s advice.';

const initialPatientData = {
    symptoms: '',
    duration: '',
    danger: '',
    pregnancy: '',
    hasPrescription: '',
    prescriptionText: '',
};

const hasAnyKeyword = (text, keywords) => {
    const value = (text || '').toLowerCase();
    return keywords.some((keyword) => value.includes(keyword));
};

const hasWholeWord = (text, words) => {
    const value = (text || '').toLowerCase();
    return words.some((word) => new RegExp(`\\b${word}\\b`).test(value));
};

const isYes = (text) => hasWholeWord(text, ['yes', 'y']);
const isNo = (text) => hasWholeWord(text, ['no', 'n']);

const extractDays = (text) => {
    if (!text) return null;
    const value = text.toLowerCase();
    const numberMatch = value.match(/\d+/);
    if (!numberMatch) return null;

    const number = Number(numberMatch[0]);
    if (Number.isNaN(number)) return null;

    if (hasAnyKeyword(value, ['week', 'weeks'])) return number * 7;
    if (hasAnyKeyword(value, ['month', 'months'])) return number * 30;
    return number;
};

const medicineGuide = (text) => {
    if (!text.trim()) {
        return 'Please follow exactly what is written in the prescription. If unclear, ask your pharmacist or doctor.';
    }

    const dosePatterns = [...text.matchAll(/\b([0-2])[-/ ]([0-2])[-/ ]([0-2])\b/g)];
    if (!dosePatterns.length) {
        return 'Follow the medicine name and timing exactly as written by your doctor.';
    }

    const lines = dosePatterns.map((match) => {
        const morning = match[1];
        const noon = match[2];
        const night = match[3];
        return `${match[0]} means: morning ${morning}, afternoon ${noon}, night ${night} tablet.`;
    });

    return lines.join('\n');
};

const buildGuidance = (data) => {
    const dangerKeywords = ['breath', 'chest', 'unconscious', 'bleeding', 'severe pain', 'fit', 'seizure'];
    const dangerFlag = isYes(data.danger) || hasAnyKeyword(data.danger, dangerKeywords) || hasAnyKeyword(data.symptoms, dangerKeywords);
    const days = extractDays(data.duration);
    const prolongedSymptoms = days !== null && days >= 3;

    let nextStep = 'Next step: Rest at home, drink enough water, and monitor for 24 hours. If not better, visit a local doctor.';

    if (dangerFlag) {
        nextStep = 'Next step: Go to a hospital urgently or call emergency number 108.';
    } else if (prolongedSymptoms || isYes(data.pregnancy)) {
        nextStep = 'Next step: Visit a nearby doctor today.';
    }

    const summary = [
        'I understood:',
        `Symptoms: ${data.symptoms || 'not shared'}.`,
        `Since when: ${data.duration || 'not clear'}.`,
        `Danger signs: ${data.danger || 'not shared'}.`,
        `Pregnancy information: ${data.pregnancy || 'not shared'}.`,
    ].join('\n');

    let prescriptionText = '';
    if (isYes(data.hasPrescription)) {
        prescriptionText = `\n\nMedicine help:\n${medicineGuide(data.prescriptionText)}\nTake medicine on time. If a dose is missed, do not take double dose.`;
    }

    return `${summary}\n\n${nextStep}${prescriptionText}`;
};

const addSafeNote = (text) => `${text}\n\n${SAFE_NOTE}`;

const AgenticChatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [msgs, setMsgs] = useState([{
        role: 'agent',
        text: addSafeNote(
            'Hello! I am your Rural Health Assistant.\nI will ask simple questions.\nPlease answer in short words.\nStep 1: What problem are you feeling? (fever, pain, weakness, cough, pregnancy)'
        ),
    }]);
    const [input, setInput] = useState('');
    const [stage, setStage] = useState('symptom');
    const [patientData, setPatientData] = useState(initialPatientData);
    const [isTyping, setIsTyping] = useState(false);
    const [step, setStep] = useState(1);

    const quickReplies = useMemo(() => {
        if (stage === 'symptom') return ['Fever', 'Pain', 'Weakness', 'Cough', 'Pregnancy'];
        if (stage === 'duration') return ['1 day', '2 days', '3 days', '1 week'];
        if (stage === 'danger') return ['Yes', 'No', 'Breathing trouble', 'Severe pain'];
        if (stage === 'pregnancy') return ['Yes', 'No', 'Not sure'];
        if (stage === 'prescription_check') return ['Yes, I have prescription', 'No'];
        if (stage === 'prescription_details') return ['1-0-1', '0-1-0', '1-1-1'];
        return ['Start again'];
    }, [stage]);

    const sendAgentMessage = (text) => {
        setMsgs((prev) => [...prev, { role: 'agent', text: addSafeNote(text) }]);
    };

    const resetFlow = () => {
        setPatientData(initialPatientData);
        setStage('symptom');
        setStep(1);
        sendAgentMessage('Let us start again.\nStep 1: What problem are you feeling?');
    };

    const finalizeFlow = (finalData) => {
        setStage('done');
        setStep(6);
        sendAgentMessage(`${buildGuidance(finalData)}\n\nIf condition becomes worse suddenly, do not delay seeking help.`);
    };

    const processInput = (rawText) => {
        const userMsg = rawText.trim();
        if (!userMsg || isTyping) return;

        setMsgs((prev) => [...prev, { role: 'user', text: userMsg }]);
        setInput('');
        setIsTyping(true);

        setTimeout(() => {
            const clean = userMsg.toLowerCase();

            if (hasAnyKeyword(clean, ['restart', 'reset', 'start again'])) {
                resetFlow();
                setIsTyping(false);
                return;
            }

            if (stage === 'symptom') {
                const nextData = { ...patientData, symptoms: userMsg };
                setPatientData(nextData);
                setStage('duration');
                setStep(2);
                sendAgentMessage('Step 2: Since when are you feeling this problem? (for example: 1 day, 3 days, 1 week)');
                setIsTyping(false);
                return;
            }

            if (stage === 'duration') {
                const nextData = { ...patientData, duration: userMsg };
                setPatientData(nextData);
                setStage('danger');
                setStep(3);
                sendAgentMessage('Step 3: Is there breathing trouble, unconsciousness, severe pain, or bleeding? (yes/no)');
                setIsTyping(false);
                return;
            }

            if (stage === 'danger') {
                const nextData = { ...patientData, danger: userMsg };
                setPatientData(nextData);
                setStage('pregnancy');
                setStep(4);
                sendAgentMessage('Step 4: Are you pregnant or is there a chance of pregnancy? (yes/no/not sure)');
                setIsTyping(false);
                return;
            }

            if (stage === 'pregnancy') {
                const normalized = clean;
                const pregnancyAnswer = isNo(normalized) ? 'No' : userMsg;
                const nextData = { ...patientData, pregnancy: pregnancyAnswer };
                setPatientData(nextData);
                setStage('prescription_check');
                setStep(5);
                sendAgentMessage('Step 5: Do you have a doctor\'s prescription? (yes/no)');
                setIsTyping(false);
                return;
            }

            if (stage === 'prescription_check') {
                const hasPrescription = isYes(clean) ? 'Yes' : userMsg;
                const nextData = { ...patientData, hasPrescription };
                setPatientData(nextData);

                if (isYes(clean)) {
                    setStage('prescription_details');
                    sendAgentMessage('Okay. Please type what is written on the prescription. Example: Paracetamol 1-0-1.');
                    setIsTyping(false);
                    return;
                }

                finalizeFlow(nextData);
                setIsTyping(false);
                return;
            }

            if (stage === 'prescription_details') {
                const nextData = { ...patientData, prescriptionText: userMsg };
                setPatientData(nextData);
                finalizeFlow(nextData);
                setIsTyping(false);
                return;
            }

            sendAgentMessage('You can type "Start again" to begin a new health check.');
            setIsTyping(false);
        }, 450);
    };

    const progressWidth = `${Math.min((step / 6) * 100, 100)}%`;

    const featureCards = [
        { icon: 'thermometer', label: 'Fever Check' },
        { icon: 'heart-pulse', label: 'Pain Support' },
        { icon: 'battery-low', label: 'Weakness' },
        { icon: 'baby', label: 'Pregnancy' },
    ];

    return (
        <div className="fixed bottom-3 right-3 md:bottom-6 md:right-6 z-50 flex flex-col items-end">
            {isOpen && (
                <div className="mb-4 w-[92vw] max-w-[30rem] h-[78vh] max-h-[42rem] min-h-[31rem] rounded-3xl border border-emerald-100 bg-white shadow-[0_28px_80px_-34px_rgba(20,83,45,0.6)] overflow-hidden">
                    <div className="relative bg-gradient-to-br from-emerald-600 via-green-600 to-lime-500 p-4 text-white">
                        <div className="absolute -top-14 -right-10 h-32 w-32 rounded-full bg-white/20 blur-2xl" />
                        <div className="relative flex items-start justify-between gap-3">
                            <div>
                                <div className="flex items-center gap-2">
                                    <LucideIcon name="heart-handshake" className="w-5 h-5" />
                                    <span className="font-semibold text-base">Rural Health Assistant</span>
                                </div>
                                <p className="text-xs mt-1 text-emerald-50">Simple questions, clear guidance</p>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="rounded-full p-2 bg-white/20 hover:bg-white/30 transition-colors"
                                aria-label="Close chatbot"
                            >
                                <LucideIcon name="x" className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="mt-3">
                            <div className="flex items-center justify-between text-[11px] text-emerald-50">
                                <span>Step {step} / 6</span>
                                <span>Voice-style short chat</span>
                            </div>
                            <div className="mt-1 h-1.5 rounded-full bg-white/25">
                                <div className="h-1.5 rounded-full bg-white transition-all duration-300" style={{ width: progressWidth }} />
                            </div>
                        </div>
                    </div>

                    <div className="px-4 py-3 bg-gradient-to-r from-emerald-50 to-lime-50 border-b border-emerald-100">
                        <div className="grid grid-cols-2 gap-2">
                            {featureCards.map((feature) => (
                                <div key={feature.label} className="flex items-center gap-2 rounded-xl bg-white/90 border border-emerald-100 px-2 py-1.5">
                                    <LucideIcon name={feature.icon} className="w-4 h-4 text-emerald-600" />
                                    <span className="text-[11px] font-medium text-emerald-700">{feature.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div
                        className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-slate-50"
                        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(15,23,42,0.08) 1px, transparent 0)', backgroundSize: '22px 22px' }}
                    >
                        {msgs.map((m, i) => (
                            <div key={i} className={`flex ${m.role === 'agent' ? 'justify-start' : 'justify-end'}`}>
                                <div
                                    className={`max-w-[88%] p-3 rounded-2xl text-sm leading-5 whitespace-pre-line shadow-sm ${
                                        m.role === 'agent'
                                            ? 'bg-white border border-slate-200 text-slate-700'
                                            : 'bg-gradient-to-br from-emerald-600 to-green-600 text-white'
                                    }`}
                                >
                                    {m.text}
                                </div>
                            </div>
                        ))}
                        {isTyping && (
                            <div className="flex justify-start">
                                <div className="rounded-2xl px-3 py-2 text-xs bg-white border border-slate-200 text-slate-500">Assistant is preparing...</div>
                            </div>
                        )}
                    </div>

                    <div className="border-t border-emerald-100 bg-white px-3 py-3 space-y-2">
                        <div className="flex gap-2 overflow-x-auto pb-1">
                            {quickReplies.map((reply) => (
                                <button
                                    key={reply}
                                    type="button"
                                    onClick={() => processInput(reply)}
                                    className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs text-emerald-700 hover:bg-emerald-100 transition-colors"
                                >
                                    {reply}
                                </button>
                            ))}
                        </div>
                        <div className="flex gap-2">
                            <input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && processInput(input)}
                                className="flex-1 rounded-full border border-emerald-200 px-4 py-2 text-sm outline-none focus:border-emerald-400"
                                placeholder="Type a short answer..."
                            />
                            <button
                                onClick={() => processInput(input)}
                                className="p-3 rounded-full bg-gradient-to-br from-emerald-600 to-green-600 text-white hover:scale-105 transition-transform"
                                aria-label="Send message"
                            >
                                <LucideIcon name="send" className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <button
                onClick={() => setIsOpen((prev) => !prev)}
                className="w-16 h-16 rounded-full text-white bg-gradient-to-br from-emerald-600 via-green-600 to-lime-500 shadow-[0_18px_45px_-20px_rgba(20,83,45,0.85)] flex items-center justify-center hover:scale-110 transition-transform"
                aria-label={isOpen ? 'Close health assistant' : 'Open health assistant'}
            >
                <LucideIcon name={isOpen ? 'x' : 'message-square-heart'} className="w-7 h-7" />
            </button>
        </div>
    );
};

export default AgenticChatbot;
