import React, { useContext } from 'react';
import LucideIcon from '../common/LucideIcon';
import { AppContext } from '../../context/AppContext';

const DoctorDashboard = () => {
    const { appointments, setAppointments, currentUser, setPrintData } = useContext(AppContext);
    const [voice, setVoice] = React.useState('');

    const pendingAppointments = appointments.filter(a => a.doctorId === currentUser?.id && a.status === 'Pending');

    const handleAccept = (appId) => {
        setAppointments(appointments.map(a => a.id === appId ? { ...a, status: 'Accepted' } : a));
    };

    const handleDecline = (appId) => {
        setAppointments(appointments.map(a => a.id === appId ? { ...a, status: 'Declined' } : a));
    };

    const recordPrescription = (appId) => {
        const app = appointments.find(a => a.id === appId);
        if (voice && app) {
            setPrintData({
                doctorName: currentUser.name,
                patientName: app.patientName,
                prescription: voice,
                date: new Date().toLocaleDateString()
            });
            setVoice('');
        }
    };

    return (
        <div className="max-w-6xl mx-auto p-6 slide-in min-h-screen">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-slate-800">Doctor Dashboard</h2>
                    <p className="text-slate-500">Welcome, {currentUser?.name} ({currentUser?.dept})</p>
                </div>
                <div className="bg-indigo-100 text-indigo-800 px-4 py-2 rounded-lg font-bold flex items-center gap-2">
                    <LucideIcon name="stethoscope" className="w-5 h-5"/> Doctor Panel
                </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="bg-white p-4 rounded-xl border border-slate-200"><div className="text-slate-500 text-xs font-bold uppercase">Total Requests</div><div className="text-2xl font-bold text-indigo-600">{appointments.filter(a => a.doctorId === currentUser?.id).length}</div></div>
                <div className="bg-white p-4 rounded-xl border border-slate-200"><div className="text-slate-500 text-xs font-bold uppercase">Pending</div><div className="text-2xl font-bold text-yellow-600">{pendingAppointments.length}</div></div>
                <div className="bg-white p-4 rounded-xl border border-slate-200"><div className="text-slate-500 text-xs font-bold uppercase">Accepted Today</div><div className="text-2xl font-bold text-green-600">{appointments.filter(a => a.doctorId === currentUser?.id && a.status === 'Accepted').length}</div></div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-xl font-bold mb-4">Pending Appointment Requests</h3>
                {pendingAppointments.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">No pending requests</div>
                ) : (
                    <div className="space-y-4">
                        {pendingAppointments.map(app => (
                            <div key={app.id} className="flex gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
                                <div className="flex-1">
                                    <h4 className="font-bold">{app.patientName}, {app.patientAge} yrs ({app.patientGender})</h4>
                                    <p className="text-sm text-slate-600">UHID: {app.patientId}</p>
                                    <p className="text-sm text-slate-600 mt-1"><strong>Symptoms:</strong> {app.symptoms}</p>
                                    <p className="text-xs text-slate-500 mt-2"><strong>Urgency:</strong> <span className={`font-bold ${app.urgency === 'High' ? 'text-red-600' : 'text-green-600'}`}>{app.urgency}</span></p>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => handleAccept(app.id)} className="bg-green-600 text-white px-4 py-2 rounded font-bold hover:bg-green-700">
                                        Accept
                                    </button>
                                    <button onClick={() => handleDecline(app.id)} className="bg-red-600 text-white px-4 py-2 rounded font-bold hover:bg-red-700">
                                        Decline
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mt-6">
                <h3 className="text-xl font-bold mb-4">Record Prescription (Voice)</h3>
                <div className="flex gap-2">
                    <input 
                        value={voice}
                        onChange={e => setVoice(e.target.value)}
                        placeholder="E.g. Paracetamol 500mg twice daily for 5 days"
                        className="flex-1 p-3 border rounded-lg"
                    />
                    <button className="bg-indigo-600 text-white px-4 rounded-lg font-bold hover:bg-indigo-700">
                        <LucideIcon name="mic" className="w-5 h-5"/>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DoctorDashboard;
