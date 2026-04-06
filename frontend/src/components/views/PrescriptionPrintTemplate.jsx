import React, { useContext } from 'react';
import { AppContext } from '../../context/AppContext';

const PrescriptionPrintTemplate = () => {
    const { printData } = useContext(AppContext);
    if (!printData) return null;
    
    return (
        <div style={{ position: 'fixed', top: 0, left: '-2500px', width: '210mm', minHeight: '297mm', zIndex: -50 }}>
            <div id="prescription-print-area" className="bg-white text-black font-sans p-12 h-full relative">
                <div className="flex justify-between items-start border-b-4 border-indigo-600 pb-6 mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-indigo-900">GraminCare Hospital</h1>
                        <p className="text-slate-600">Medical Consultation Prescription</p>
                        <p className="text-xs text-slate-500">License No: MCI-12345</p>
                    </div>
                    <div className="text-right">
                        <h2 className="text-xl font-bold text-slate-800">PRESCRIPTION</h2>
                        <p className="text-sm">{printData.date}</p>
                    </div>
                </div>
                
                <div className="grid grid-cols-2 gap-6 mb-8">
                    <div>
                        <p className="text-xs text-slate-500 uppercase font-bold">Patient</p>
                        <p className="font-bold text-lg">{printData.patientName}</p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500 uppercase font-bold">Doctor</p>
                        <p className="font-bold text-lg">{printData.doctorName}</p>
                    </div>
                </div>

                <div className="mb-8">
                    <p className="text-xs text-slate-500 uppercase font-bold mb-3">Prescription</p>
                    <div className="border-l-4 border-indigo-600 pl-4">
                        <p className="text-lg font-monospace whitespace-pre-wrap">{printData.prescription}</p>
                    </div>
                </div>

                <div className="absolute bottom-12 left-12 right-12 text-center text-xs text-slate-500">
                    <p>Issued by: Dr. {printData.doctorName}</p>
                    <p>Date: {printData.date}</p>
                </div>
            </div>
        </div>
    );
};

export default PrescriptionPrintTemplate;
