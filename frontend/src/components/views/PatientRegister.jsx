import React, { useContext } from 'react';
import LucideIcon from '../common/LucideIcon';
import { AppContext } from '../../context/AppContext';

const PatientRegister = () => {
    const { registerPatient, setCurrentView } = useContext(AppContext);
    const [form, setForm] = React.useState({ name: '', age: '', gender: 'Male', mobile: '', password: '' });
    
    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 slide-in">
            <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full border border-slate-100 text-center">
                <h2 className="text-2xl font-bold mb-4">Patient Registration</h2>
                <input className="w-full p-3 border rounded mb-2" placeholder="Full Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} />
                <input className="w-full p-3 border rounded mb-2" placeholder="Age" value={form.age} onChange={e=>setForm({...form,age:e.target.value})} />
                <select className="w-full p-3 border rounded mb-2" value={form.gender} onChange={e=>setForm({...form,gender:e.target.value})}><option>Male</option><option>Female</option></select>
                <input className="w-full p-3 border rounded mb-2" placeholder="Mobile" value={form.mobile} onChange={e=>setForm({...form,mobile:e.target.value})} />
                <input className="w-full p-3 border rounded mb-4" type="password" placeholder="Password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} />
                <button onClick={() => registerPatient(form)} className="w-full bg-indigo-600 text-white py-3 rounded font-bold">Register</button>
                <button onClick={() => setCurrentView('landing')} className="text-sm text-slate-400 mt-4">Cancel</button>
            </div>
        </div>
    );
};

export default PatientRegister;
