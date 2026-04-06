import React, { useContext } from 'react';
import LucideIcon from '../common/LucideIcon';
import { AppContext } from '../../context/AppContext';

const PatientDashboard = () => {
    const { setCurrentView, currentUser, appointments } = useContext(AppContext);
    
    const myAppointments = appointments.filter(a => a.patientId === currentUser?.id);

    return (
        <div className="max-w-6xl mx-auto p-6 slide-in min-h-screen">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-slate-800">Patient Dashboard</h2>
                    <p className="text-slate-500">Welcome, {currentUser?.name} (UHID: {currentUser?.id})</p>
                </div>
                <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-lg font-bold flex items-center gap-2">
                    <LucideIcon name="user" className="w-5 h-5"/> Patient Portal
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4 mb-8">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={() => setCurrentView('symptom-check')}>
                    <LucideIcon name="activity" className="w-8 h-8 text-indigo-600 mb-3"/>
                    <h3 className="font-bold mb-1">Symptom Checker</h3>
                    <p className="text-sm text-slate-500">AI-powered health analysis</p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={() => setCurrentView('consultation')}>
                    <LucideIcon name="video" className="w-8 h-8 text-green-600 mb-3"/>
                    <h3 className="font-bold mb-1">Consultations</h3>
                    <p className="text-sm text-slate-500">Video consultations with doctors</p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:shadow-md transition-shadow">
                    <LucideIcon name="pill" className="w-8 h-8 text-emerald-600 mb-3"/>
                    <h3 className="font-bold mb-1">My Prescriptions</h3>
                    <p className="text-sm text-slate-500">{myAppointments.length} appointments</p>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-xl font-bold mb-4">My Appointments</h3>
                {myAppointments.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">
                        <LucideIcon name="calendar" className="w-12 h-12 mx-auto mb-3 text-slate-300"/>
                        <p>No appointments yet. Use Symptom Checker to book an appointment.</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {myAppointments.map(app => (
                            <div key={app.id} className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
                                <div className="flex-1">
                                    <h4 className="font-bold">{app.doctorName}</h4>
                                    <p className="text-sm text-slate-600">{app.department} • {app.date} at {app.slot}</p>
                                    <p className="text-xs text-slate-500 mt-1">Symptoms: {app.symptoms.substring(0, 50)}...</p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                    app.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                                    app.status === 'Accepted' ? 'bg-green-100 text-green-700' :
                                    'bg-red-100 text-red-700'
                                }`}>{app.status}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PatientDashboard;
