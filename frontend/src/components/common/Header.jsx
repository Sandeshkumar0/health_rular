import React, { useContext } from 'react';
import LucideIcon from './LucideIcon';
import { AppContext } from '../../context/AppContext';

const Header = () => {
    const { setUserRole, setCurrentView } = useContext(AppContext);
    return (
        <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/75 backdrop-blur-md">
            <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
                <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setCurrentView('landing')}>
                    <img
                        src="/mesys-logo.svg"
                        alt="Mesys"
                        className="h-10 md:h-11 w-auto object-contain"
                    />
                </div>
                <button
                    onClick={() => { setUserRole(null); setCurrentView('landing'); }}
                    className="text-slate-400 hover:text-red-500"
                    aria-label="Logout"
                >
                    <LucideIcon name="log-out" className="w-5 h-5" />
                </button>
            </div>
        </header>
    );
};

export default Header;
