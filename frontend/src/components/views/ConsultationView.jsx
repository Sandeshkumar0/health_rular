import React, { useContext } from 'react';
import LucideIcon from '../common/LucideIcon';
import { AppContext } from '../../context/AppContext';

const ConsultationView = () => {
    const { setCurrentView, currentUser } = useContext(AppContext);

    return (
        <div className="max-w-6xl mx-auto p-6 slide-in min-h-screen">
            <button onClick={() => setCurrentView('patient-dash')} className="mb-4 text-slate-400 flex items-center font-bold hover:text-slate-600">
                <LucideIcon name="arrow-left" className="w-4 h-4 mr-2"/> Back to Dashboard
            </button>

            <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200">
                    <h3 className="text-xl font-bold mb-4">Active Consultation</h3>
                    <div className="bg-slate-900 aspect-video rounded-lg mb-4 flex items-center justify-center">
                        <div className="text-center">
                            <LucideIcon name="video-off" className="w-12 h-12 text-slate-600 mx-auto mb-2"/>
                            <p className="text-slate-500 text-sm">Waiting for doctor to join...</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button className="flex-1 bg-red-600 text-white py-2 rounded-lg font-bold hover:bg-red-700 flex items-center justify-center gap-2">
                            <LucideIcon name="phone-off" className="w-5 h-5"/> End Call
                        </button>
                        <button className="flex-1 bg-slate-600 text-white py-2 rounded-lg font-bold hover:bg-slate-700 flex items-center justify-center gap-2">
                            <LucideIcon name="settings" className="w-5 h-5"/>
                        </button>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200">
                    <h3 className="text-xl font-bold mb-4">Chat</h3>
                    <div className="bg-slate-50 h-96 rounded-lg p-4 mb-4 overflow-y-auto space-y-3">
                        <div className="bg-white p-3 rounded-lg border border-slate-200 text-sm w-3/4">
                            <p className="text-slate-700">Please describe your symptoms in detail.</p>
                        </div>
                        <div className="bg-blue-100 p-3 rounded-lg border border-blue-200 text-sm w-3/4 ml-auto">
                            <p className="text-slate-800">I have a fever and cough</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <input type="text" placeholder="Type message..." className="flex-1 p-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"/>
                        <button className="bg-indigo-600 text-white p-2 rounded-lg"><LucideIcon name="send" className="w-5 h-5"/></button>
                    </div>
                </div>
            </div>

            <div className="mt-6 bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
                <h3 className="text-xl font-bold mb-4">Medical Records & Prescriptions</h3>
                <div className="text-center py-8 text-slate-500">
                    <LucideIcon name="file-text" className="w-12 h-12 mx-auto mb-3 text-slate-300"/>
                    <p>No prescriptions yet</p>
                </div>
            </div>
        </div>
    );
};

export default ConsultationView;
