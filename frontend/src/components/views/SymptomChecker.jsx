import React, { useState, useContext } from 'react';
import LucideIcon from '../common/LucideIcon';
import { AppContext } from '../../context/AppContext';

const SymptomChecker = () => {
    const { t, setCurrentView, doctors, bookAppointment, currentUser } = useContext(AppContext);
    const [input, setInput] = useState("");
    const [stage, setStage] = useState('input');
    const [suggestedDoctors, setSuggestedDoctors] = useState([]);
    const [triageData, setTriageData] = useState(null);

    if (!currentUser) return <div className="p-10 text-center">Please log in to use Symptom Checker.</div>;

    const handleAnalyze = () => {
        setStage('processing');
        setTimeout(() => {
            const lower = input.toLowerCase();
            let dept = "General Physician", urgency = "Low";
            if (lower.includes("chest") || lower.includes("heart")) { dept = "Cardiology"; urgency = "High"; }
            else if (lower.includes("baby") || lower.includes("child")) { dept = "Pediatrics"; }
            else if (lower.includes("skin") || lower.includes("rash")) { dept = "Dermatology"; }
            else if (lower.includes("pregnant")) { dept = "Gynecology"; }
            const matches = doctors.filter(d => d.dept === dept);
            const fallbacks = doctors.filter(d => d.dept === "General Physician");
            setSuggestedDoctors([...matches, ...fallbacks].slice(0, 5));
            setTriageData({ dept, urgency });
            setStage('selection');
        }, 1500);
    };

    return (
        <div className="max-w-4xl mx-auto p-6 slide-in min-h-screen">
            <button onClick={() => setCurrentView('patient-dash')} className="mb-4 text-slate-400 flex items-center font-bold"><LucideIcon name="arrow-left" className="w-4 h-4 mr-2"/> Back</button>
            {stage === 'input' && (
                <div className="max-w-xl mx-auto">
                    <h2 className="text-2xl font-bold mb-4">{t('symptoms_prompt')}</h2>
                    <textarea value={input} onChange={e => setInput(e.target.value)} className="w-full h-40 p-4 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 resize-none text-lg" placeholder="Describe symptoms..."></textarea>
                    <button onClick={handleAnalyze} disabled={!input} className="w-full mt-4 bg-indigo-600 text-white py-3 rounded-xl font-bold">Analyze & Find Doctors</button>
                </div>
            )}
            {stage === 'processing' && <div className="text-center py-20"><div className="animate-spin w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4"></div>Analyzing...</div>}
            {stage === 'selection' && (
                <div>
                    <div className="bg-indigo-50 p-4 rounded-xl mb-6"><h3 className="font-bold text-indigo-900">Result: {triageData.dept} ({triageData.urgency})</h3></div>
                    <div className="grid md:grid-cols-2 gap-4">
                        {suggestedDoctors.map(doc => (
                            <div key={doc.id} className="bg-white p-5 rounded-2xl border shadow-sm flex gap-4">
                                <img src={doc.image} className="w-20 h-20 rounded-xl object-cover" />
                                <div className="flex-1">
                                    <h4 className="font-bold">{doc.name}</h4>
                                    <p className="text-sm text-slate-500">{doc.dept}</p>
                                    <div className="mt-2 flex gap-2">
                                        {['10:00 AM', '04:00 PM'].map(slot => 
                                            <button key={slot} onClick={() => bookAppointment(doc, slot, input, triageData.urgency)} className="flex-1 py-1 text-xs border rounded hover:bg-indigo-600 hover:text-white">{slot}</button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SymptomChecker;
