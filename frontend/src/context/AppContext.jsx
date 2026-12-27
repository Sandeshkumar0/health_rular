import React, { useState, useEffect, createContext } from 'react';
import {
    INITIAL_DOCTORS,
    INITIAL_PATIENTS,
    INITIAL_AMBULANCES,
    INITIAL_PHARMACISTS,
    INITIAL_PHARMACY_INVENTORY
} from '../data/mockData';

// Context and its provider share one module for the legacy views.
// eslint-disable-next-line react-refresh/only-export-components
export const AppContext = createContext();

export const AppProvider = ({ children }) => {
    const [lang, setLang] = useState('en');
    const [userRole, setUserRole] = useState(null);
    const [currentView, setCurrentView] = useState('landing');
    const [doctors, setDoctors] = useState(INITIAL_DOCTORS);
    const [patients, setPatients] = useState(INITIAL_PATIENTS);
    const [ambulances, setAmbulances] = useState(INITIAL_AMBULANCES);
    const [pharmacists, setPharmacists] = useState(INITIAL_PHARMACISTS);
    const [pharmacy, setPharmacy] = useState(INITIAL_PHARMACY_INVENTORY);
    const [currentUser, setCurrentUser] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [activePatient, setActivePatient] = useState(null);
    const [printData, setPrintData] = useState(null);
    const [pharmacyPrintData, setPharmacyPrintData] = useState(null); 

    const t = (key) => key;

    // Dynamic Script Loading for PDF Generation
    useEffect(() => {
        const loadScript = (src) => {
            return new Promise((resolve, reject) => {
                if (document.querySelector(`script[src="${src}"]`)) {
                    resolve();
                    return;
                }
                const script = document.createElement('script');
                script.src = src;
                script.onload = resolve;
                script.onerror = reject;
                document.head.appendChild(script);
            });
        };

        Promise.all([
            loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'),
            loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js')
        ]).then(() => {
            console.log('PDF libraries loaded');
        }).catch(err => console.error("Failed to load PDF libraries", err));
    }, []);

    const login = (role, inputId, password) => {
        if (role === 'admin' && inputId === 'admin' && password === 'admin') {
            setUserRole('admin'); setCurrentView('admin-dash'); return true;
        }
        let user = null;
        if (role === 'pharmacist') {
            user = pharmacists.find(u => (u.mobile === inputId || u.id === inputId) && u.password === password);
            if (user) { setCurrentUser(user); setUserRole('pharmacist'); setCurrentView('pharmacy-dash'); return true; }
        }
        if (role === 'ambulance') {
            user = ambulances.find(u => (u.mobile === inputId || u.id === inputId) && u.password === password);
            if (user) { setCurrentUser(user); setUserRole('ambulance'); setCurrentView('ambulance-dash'); return true; }
        }
        if (role === 'patient') {
            user = patients.find(u => (u.mobile === inputId || u.id === inputId) && u.password === password);
            if (user) { setCurrentUser(user); setUserRole('patient'); setCurrentView('patient-dash'); return true; }
        } 
        if (role === 'doctor') {
            user = doctors.find(doc => (doc.id.toString() === inputId || doc.regNo === inputId) && doc.password === password);
            if (user) { setCurrentUser(user); setUserRole('doctor'); setCurrentView('doctor-dash'); return true; }
        }
        return false;
    };

    const updateDoctorPassword = (docId, newPass) => {
        setDoctors(doctors.map(d => d.id === docId ? { ...d, password: newPass } : d));
    };

    const registerPatient = (patientData) => {
        const newPatient = { ...patientData, id: `UHID-${1000 + patients.length + 1}` };
        setPatients([...patients, newPatient]);
        setCurrentUser(newPatient); setUserRole('patient'); setCurrentView('patient-dash');
    };

    const bookAppointment = (doctor, slot, symptoms, urgency) => {
        if (!currentUser) return;
        const newApp = {
            id: Date.now(),
            patientId: currentUser.id, patientName: currentUser.name, patientAge: currentUser.age, patientGender: currentUser.gender,
            doctorId: doctor.id, doctorName: doctor.name, department: doctor.dept,
            symptoms: symptoms, urgency: urgency, status: 'Pending', slot: slot, date: new Date().toLocaleDateString()
        };
        setAppointments([newApp, ...appointments]); setCurrentView('patient-dash');
    };

    const updateAppointmentStatus = (appId, status) => {
        setAppointments(apps => apps.map(a => a.id === appId ? { ...a, status } : a));
    };

    return (
        <AppContext.Provider value={{ 
            lang, setLang, t, userRole, setUserRole, currentView, setCurrentView,
            doctors, setDoctors, patients, setPatients, ambulances, setAmbulances, pharmacy, setPharmacy, pharmacists, setPharmacists,
            currentUser, setCurrentUser, login, registerPatient, updateDoctorPassword,
            appointments, setAppointments, bookAppointment, updateAppointmentStatus,
            activePatient, setActivePatient, printData, setPrintData,
            pharmacyPrintData, setPharmacyPrintData
        }}>
            {children}
        </AppContext.Provider>
    );
};
