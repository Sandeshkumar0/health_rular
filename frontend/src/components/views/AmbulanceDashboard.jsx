import React, { useContext } from 'react';
import LucideIcon from '../common/LucideIcon';
import MesysLogo from '../common/MesysLogo';
import { AppContext } from '../../context/AppContext';

const AmbulanceDashboard = () => {
    const { ambulances, setAmbulances, currentUser } = useContext(AppContext);
    const toggleStatus = (id) => setAmbulances(ambulances.map(a => a.id === id ? { ...a, status: a.status === 'Available' ? 'On Duty' : 'Available' } : a));
    
    return (
        <div className="max-w-6xl mx-auto p-6 slide-in min-h-screen">
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    padding: '10px 14px',
                    borderRadius: '14px',
                    marginBottom: '16px',
                    background: 'linear-gradient(96deg, #66aeef 0%, #4e98e4 22%, #347fd0 54%, #1e5daa 100%)',
                    boxShadow: '0 10px 24px rgba(8, 35, 86, 0.24)',
                }}
            >
                <div
                    style={{
                        marginLeft: '20px',
                        marginRight: '10px',
                        width: '266px',
                        height: '66px',
                        overflow: 'hidden',
                        display: 'inline-flex',
                        alignItems: 'center',
                    }}
                >
                    <MesysLogo size="lg" />
                </div>
                <div style={{ color: '#eef5ff', fontWeight: 800, fontSize: '18px' }}>Ambulance Dashboard</div>
            </div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-slate-800">Ambulance Fleet</h2>
                    <p className="text-slate-500">Welcome, {currentUser?.driver}</p>
                </div>
                <div className="bg-red-100 text-red-800 px-4 py-2 rounded-lg font-bold flex items-center gap-2">
                    <LucideIcon name="ambulance" className="w-5 h-5"/> Emergency Control
                </div>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
                {ambulances.map(amb => (
                    <div key={amb.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
                        <div className={`absolute top-0 left-0 w-1 h-full ${amb.status === 'Available' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                        <div className="flex justify-between items-start mb-4">
                            <div className="bg-slate-100 p-3 rounded-full"><LucideIcon name="truck" className="w-6 h-6 text-slate-600"/></div>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${amb.status === 'Available' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{amb.status}</span>
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-1">{amb.id}</h3>
                        <p className="text-sm text-slate-500 mb-4">Driver: {amb.driver}</p>
                        <div className="space-y-2 text-sm text-slate-600 mb-6">
                            <div className="flex items-center gap-2"><LucideIcon name="phone" className="w-4 h-4"/> {amb.mobile}</div>
                            <div className="flex items-center gap-2"><LucideIcon name="map-pin" className="w-4 h-4"/> {amb.location}</div>
                        </div>
                        <button onClick={()=>toggleStatus(amb.id)} className={`w-full py-2 rounded-lg font-bold text-white transition-colors ${amb.status === 'Available' ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}>
                            {amb.status === 'Available' ? 'Dispatch Now' : 'Mark Available'}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AmbulanceDashboard;
