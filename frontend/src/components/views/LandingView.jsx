import React, { useContext, useState } from 'react';
import { AppContext } from '../../context/AppContext';

const ROLE_TABS = [
    { key: 'patient', label: 'Patient' },
    { key: 'doctor', label: 'Doctor' },
    { key: 'admin', label: 'Admin' },
    { key: 'pharmacist', label: 'Pharmacist' },
    { key: 'ambulance', label: 'Ambulance' }
];

const LandingView = () => {
    const { setCurrentView, login } = useContext(AppContext);
    const [role, setRole] = useState('patient');
    const [id, setId] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLogin = () => {
        setError('');
        if (!id || !password) {
            setError('Please fill all fields');
            return;
        }
        const success = login(role, id, password);
        if (!success) {
            setError('Invalid credentials');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-100 via-slate-50 to-slate-100">
            <div className="max-w-7xl mx-auto px-4 pt-16 pb-20">
                <div className="max-w-4xl mx-auto text-center mb-12">
                    <span className="inline-flex items-center rounded-full border border-indigo-100 bg-white px-4 py-2 text-sm font-semibold text-indigo-600 shadow-sm">
                        Clinical Precision & Tonal Depth
                    </span>
                    <h1 className="mt-6 text-4xl md:text-6xl font-black leading-tight text-slate-900">
                        Smart Healthcare
                        <span className="block bg-gradient-to-r from-indigo-600 via-blue-700 to-teal-700 bg-clip-text text-transparent">
                            Access for Everyone
                        </span>
                    </h1>
                    <p className="mt-5 text-lg text-slate-600">
                        Choose your role to continue and access personalized healthcare services.
                    </p>
                </div>

                <div className="max-w-4xl mx-auto rounded-3xl border border-slate-200 bg-white p-5 md:p-9 shadow-xl shadow-slate-200/60">
                    <div className="flex flex-wrap gap-5 border-b border-slate-200 pb-3">
                        {ROLE_TABS.map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setRole(tab.key)}
                                className={`pb-2 text-lg font-bold transition-colors ${
                                    role === tab.key
                                        ? 'border-b-4 border-indigo-600 text-indigo-600'
                                        : 'border-b-4 border-transparent text-slate-400 hover:text-slate-600'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {error && (
                        <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <div className="mt-6 space-y-5">
                        <input
                            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-6 py-5 text-3xl/none md:text-4xl/none font-medium text-slate-700 outline-none placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white"
                            placeholder="User ID / Mobile"
                            value={id}
                            onChange={(e) => setId(e.target.value)}
                        />
                        <input
                            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-6 py-5 text-3xl/none md:text-4xl/none font-medium text-slate-700 outline-none placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white"
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <button
                        onClick={handleLogin}
                        className="mt-6 w-full rounded-2xl bg-indigo-600 py-4 text-2xl font-bold text-white transition-colors hover:bg-indigo-700"
                    >
                        Login
                    </button>

                    <p className="mt-6 text-center text-xl text-slate-500">
                        Don&apos;t have an account?{' '}
                        <button
                            onClick={() => setCurrentView('register')}
                            className="font-bold text-indigo-600 hover:text-indigo-700"
                        >
                            Register New Patient
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LandingView;
