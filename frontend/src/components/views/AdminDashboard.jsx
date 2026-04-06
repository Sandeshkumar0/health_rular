import React, { useState, useContext } from 'react';
import LucideIcon from '../common/LucideIcon';
import { AppContext } from '../../context/AppContext';
import { REVENUE_DATA } from '../../data/mockData';

const AdminDashboard = () => {
    const { doctors, setDoctors, patients, setPatients, pharmacists, setPharmacists, ambulances, setAmbulances, pharmacy, setUserRole, setCurrentView } = useContext(AppContext);
    const [view, setView] = useState('dashboard'); 
    const maxVal = Math.max(...REVENUE_DATA.map(d => d.value));
    const [newDoc, setNewDoc] = useState({ name: '', dept: 'General Physician', degree: '', password: '', image: '' });
    const [newPat, setNewPat] = useState({ name: '', mobile: '', age: '', gender: 'Male' });
    const [newPharma, setNewPharma] = useState({ name: '', mobile: '', password: '' });
    const [newAmb, setNewAmb] = useState({ driver: '', mobile: '', password: '', location: 'Base' });

    const handleAddDoc = () => { 
        if(!newDoc.name) return; 
        setDoctors([...doctors, { ...newDoc, id: Date.now(), rating: 5.0, experience: "1 Yr", regNo: "PENDING" }]); 
        setNewDoc({ name: '', dept: 'General Physician', degree: '', password: '', image: '' }); 
    };

    const handleAddPat = () => { 
        if(!newPat.name) return; 
        setPatients([...patients, { ...newPat, id: `UHID-${Date.now()}`, password: '123' }]); 
        setNewPat({ name: '', mobile: '', age: '', gender: 'Male' }); 
    };

    const handleAddPharma = () => { 
        if(!newPharma.name) return; 
        setPharmacists([...pharmacists, { ...newPharma, id: `PH-${Date.now()}` }]); 
        setNewPharma({ name: '', mobile: '', password: '' }); 
    };

    const handleAddAmb = () => { 
        if(!newAmb.driver) return; 
        setAmbulances([...ambulances, { ...newAmb, id: `AMB-${ambulances.length + 1}`, status: 'Available' }]); 
        setNewAmb({ driver: '', mobile: '', password: '', location: 'Base' }); 
    };

    return (
        <div className="min-h-screen bg-slate-100 flex font-sans text-slate-800">
            <div className="w-64 bg-indigo-900 text-white flex flex-col">
                <div className="p-6 border-b border-indigo-800 font-bold text-xl flex items-center gap-2"><LucideIcon name="shield" /> AdminPanel</div>
                <nav className="flex-1 p-4 space-y-2">
                    <button onClick={()=>setView('dashboard')} className={`w-full text-left p-3 rounded-lg flex items-center gap-3 ${view==='dashboard'?'bg-indigo-800':'hover:bg-indigo-800/50'}`}><LucideIcon name="layout-dashboard" className="w-5 h-5"/> Dashboard</button>
                    <button onClick={()=>setView('doctors')} className={`w-full text-left p-3 rounded-lg flex items-center gap-3 ${view==='doctors'?'bg-indigo-800':'hover:bg-indigo-800/50'}`}><LucideIcon name="stethoscope" className="w-5 h-5"/> Doctors</button>
                    <button onClick={()=>setView('patients')} className={`w-full text-left p-3 rounded-lg flex items-center gap-3 ${view==='patients'?'bg-indigo-800':'hover:bg-indigo-800/50'}`}><LucideIcon name="users" className="w-5 h-5"/> Patients</button>
                    <button onClick={()=>setView('pharmacy')} className={`w-full text-left p-3 rounded-lg flex items-center gap-3 ${view==='pharmacy'?'bg-indigo-800':'hover:bg-indigo-800/50'}`}><LucideIcon name="pill" className="w-5 h-5"/> Pharmacists</button>
                    <button onClick={()=>setView('ambulance')} className={`w-full text-left p-3 rounded-lg flex items-center gap-3 ${view==='ambulance'?'bg-indigo-800':'hover:bg-indigo-800/50'}`}><LucideIcon name="ambulance" className="w-5 h-5"/> Ambulance</button>
                </nav>
                <div className="p-4 border-t border-indigo-800">
                    <button onClick={() => { setUserRole(null); setCurrentView('landing'); }} className="w-full flex items-center gap-2 text-indigo-300 hover:text-white"><LucideIcon name="log-out" className="w-5 h-5"/> Logout</button>
                </div>
            </div>
            <div className="flex-1 p-8 overflow-y-auto">
                {view === 'dashboard' && (
                    <div className="slide-in">
                        <h2 className="text-3xl font-bold mb-8">Hospital Overview</h2>
                        <div className="grid grid-cols-4 gap-6 mb-8">
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"><div className="text-slate-500 text-sm font-bold uppercase mb-2">Total Patients</div><div className="text-3xl font-bold text-indigo-600">{patients.length}</div></div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"><div className="text-slate-500 text-sm font-bold uppercase mb-2">Active Doctors</div><div className="text-3xl font-bold text-emerald-600">{doctors.length}</div></div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"><div className="text-slate-500 text-sm font-bold uppercase mb-2">Pharmacy Items</div><div className="text-3xl font-bold text-blue-600">{pharmacy.length}</div></div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"><div className="text-slate-500 text-sm font-bold uppercase mb-2">Ambulances</div><div className="text-3xl font-bold text-red-600">{ambulances.filter(a=>a.status==='Available').length} / {ambulances.length}</div></div>
                        </div>
                        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 mb-8"><h3 className="font-bold text-xl mb-6">Revenue Analytics (H1 2024)</h3><div className="flex items-end h-64 gap-8">{REVENUE_DATA.map((d, i) => (<div key={i} className="flex-1 flex flex-col items-center group"><div className="w-full bg-indigo-100 rounded-t-lg relative group-hover:bg-indigo-200 transition-colors" style={{ height: `${(d.value / maxVal) * 100}%` }}><div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">₹{d.value}</div></div><div className="mt-2 text-xs font-bold text-slate-500">{d.month}</div></div>))}</div></div>
                    </div>
                )}
                {view === 'doctors' && (
                    <div className="slide-in">
                        <h2 className="text-3xl font-bold mb-6">Manage Doctors</h2>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-6">
                            <h4 className="font-bold mb-4">Add New Doctor</h4>
                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <input className="p-3 border rounded" placeholder="Dr. Name" value={newDoc.name} onChange={e=>setNewDoc({...newDoc, name: e.target.value})} />
                                <select className="p-3 border rounded" value={newDoc.dept} onChange={e=>setNewDoc({...newDoc, dept: e.target.value})}>{["General Physician", "Pediatrics", "Gynecology", "Cardiology", "Dermatology"].map(d => <option key={d}>{d}</option>)}</select>
                                <input className="p-3 border rounded" placeholder="Degree (e.g. MBBS)" value={newDoc.degree} onChange={e=>setNewDoc({...newDoc, degree: e.target.value})} />
                                <input className="p-3 border rounded" placeholder="Password" value={newDoc.password} onChange={e=>setNewDoc({...newDoc, password: e.target.value})} />
                                <input className="p-3 border rounded col-span-2" placeholder="Photo URL (Optional)" value={newDoc.image} onChange={e=>setNewDoc({...newDoc, image: e.target.value})} />
                            </div>
                            <button onClick={handleAddDoc} className="bg-indigo-600 text-white px-6 py-2 rounded font-bold">Add Doctor</button>
                        </div>
                        <div className="grid gap-4">{doctors.map(d => (<div key={d.id} className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-center"><div className="flex items-center gap-4"><img src={d.image || "https://via.placeholder.com/150"} className="w-12 h-12 rounded-full object-cover border"/><div><h4 className="font-bold">{d.name}</h4><p className="text-sm text-slate-500">{d.dept} • Pass: {d.password}</p></div></div><button onClick={()=>setDoctors(doctors.filter(x=>x.id!==d.id))} className="text-red-500 p-2 hover:bg-red-50 rounded"><LucideIcon name="trash-2" className="w-5 h-5"/></button></div>))}</div>
                    </div>
                )}
                {view === 'patients' && (
                    <div className="slide-in">
                        <h2 className="text-3xl font-bold mb-6">Manage Patients</h2>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-6">
                            <h4 className="font-bold mb-4">Register New Patient</h4>
                            <div className="grid grid-cols-4 gap-4 mb-4">
                                <input className="p-3 border rounded" placeholder="Full Name" value={newPat.name} onChange={e=>setNewPat({...newPat, name: e.target.value})} />
                                <input className="p-3 border rounded" placeholder="Mobile" value={newPat.mobile} onChange={e=>setNewPat({...newPat, mobile: e.target.value})} />
                                <input className="p-3 border rounded" placeholder="Age" value={newPat.age} onChange={e=>setNewPat({...newPat, age: e.target.value})} />
                                <select className="p-3 border rounded" value={newPat.gender} onChange={e=>setNewPat({...newPat, gender: e.target.value})}><option>Male</option><option>Female</option></select>
                            </div>
                            <button onClick={handleAddPat} className="bg-emerald-600 text-white px-6 py-2 rounded font-bold">Add Patient</button>
                        </div>
                        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden"><table className="w-full text-left"><thead className="bg-slate-50 border-b"><tr><th className="p-4">UHID</th><th className="p-4">Name</th><th className="p-4">Mobile</th><th className="p-4">Action</th></tr></thead><tbody>{patients.map(p => (<tr key={p.id} className="border-b hover:bg-slate-50"><td className="p-4 font-mono text-sm">{p.id}</td><td className="p-4 font-bold">{p.name}</td><td className="p-4">{p.mobile}</td><td className="p-4"><button onClick={()=>setPatients(patients.filter(x=>x.id!==p.id))} className="text-red-500"><LucideIcon name="trash-2" className="w-4 h-4"/></button></td></tr>))}</tbody></table></div>
                    </div>
                )}
                {view === 'pharmacy' && (
                    <div className="slide-in">
                        <h2 className="text-3xl font-bold mb-6">Manage Pharmacists</h2>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-6">
                            <div className="flex gap-4">
                                <input className="flex-1 p-3 border rounded" placeholder="Name" value={newPharma.name} onChange={e=>setNewPharma({...newPharma, name: e.target.value})}/>
                                <input className="w-40 p-3 border rounded" placeholder="Mobile (User ID)" value={newPharma.mobile} onChange={e=>setNewPharma({...newPharma, mobile: e.target.value})}/>
                                <input className="w-40 p-3 border rounded" placeholder="Password" value={newPharma.password} onChange={e=>setNewPharma({...newPharma, password: e.target.value})}/>
                                <button onClick={handleAddPharma} className="bg-emerald-600 text-white px-6 rounded font-bold">Add</button>
                            </div>
                        </div>
                        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden"><table className="w-full text-left"><thead className="bg-slate-50 border-b"><tr><th className="p-4">ID</th><th className="p-4">Name</th><th className="p-4">Mobile</th><th className="p-4">Password</th><th className="p-4">Action</th></tr></thead><tbody>{pharmacists.map(p => (<tr key={p.id} className="border-b hover:bg-slate-50"><td className="p-4 font-mono text-sm">{p.id}</td><td className="p-4 font-bold">{p.name}</td><td className="p-4">{p.mobile}</td><td className="p-4 font-mono text-xs">{p.password}</td><td className="p-4"><button onClick={()=>setPharmacists(pharmacists.filter(x=>x.id!==p.id))} className="text-red-500"><LucideIcon name="trash-2" className="w-4 h-4"/></button></td></tr>))}</tbody></table></div>
                    </div>
                )}
                {view === 'ambulance' && (
                    <div className="slide-in">
                        <h2 className="text-3xl font-bold mb-6">Manage Ambulance Fleet</h2>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-6">
                            <div className="flex gap-4">
                                <input className="flex-1 p-3 border rounded" placeholder="Driver Name" value={newAmb.driver} onChange={e=>setNewAmb({...newAmb, driver: e.target.value})}/>
                                <input className="w-40 p-3 border rounded" placeholder="Mobile (User ID)" value={newAmb.mobile} onChange={e=>setNewAmb({...newAmb, mobile: e.target.value})}/>
                                <input className="w-40 p-3 border rounded" placeholder="Password" value={newAmb.password} onChange={e=>setNewAmb({...newAmb, password: e.target.value})}/>
                                <button onClick={handleAddAmb} className="bg-red-600 text-white px-6 rounded font-bold">Add</button>
                            </div>
                        </div>
                        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden"><table className="w-full text-left"><thead className="bg-slate-50 border-b"><tr><th className="p-4">Vehicle ID</th><th className="p-4">Driver</th><th className="p-4">Mobile</th><th className="p-4">Password</th><th className="p-4">Status</th><th className="p-4">Action</th></tr></thead><tbody>{ambulances.map(p => (<tr key={p.id} className="border-b hover:bg-slate-50"><td className="p-4 font-mono text-sm">{p.id}</td><td className="p-4 font-bold">{p.driver}</td><td className="p-4">{p.mobile}</td><td className="p-4 font-mono text-xs">{p.password}</td><td className="p-4"><span className={`px-2 py-1 rounded text-xs font-bold ${p.status==='Available'?'bg-green-100 text-green-700':'bg-red-100 text-red-700'}`}>{p.status}</span></td><td className="p-4"><button onClick={()=>setAmbulances(ambulances.filter(x=>x.id!==p.id))} className="text-red-500"><LucideIcon name="trash-2" className="w-4 h-4"/></button></td></tr>))}</tbody></table></div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
