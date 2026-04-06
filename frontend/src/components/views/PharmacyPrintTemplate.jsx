import React, { useContext } from 'react';
import { AppContext } from '../../context/AppContext';

const PharmacyPrintTemplate = () => {
    const { pharmacyPrintData } = useContext(AppContext);
    if (!pharmacyPrintData) return null;
    const { id, date, patient, pharmacist, items, total } = pharmacyPrintData;
    return (
        <div style={{ position: 'fixed', top: 0, left: '-2500px', width: '210mm', minHeight: '297mm', zIndex: -50 }}>
            <div id="pharmacy-print-area" className="bg-white text-black font-sans p-12 h-full relative">
                <div className="flex justify-between items-start border-b-4 border-emerald-600 pb-6 mb-6"><div><h1 className="text-3xl font-bold text-emerald-900">GraminCare Pharmacy</h1><p className="text-slate-600">24/7 Medical Store, Rural Health Zone</p><p className="text-xs text-slate-500">DL No: KA-BZ-2024-9922</p></div><div className="text-right"><h2 className="text-xl font-bold text-slate-800">INVOICE</h2><p className="text-sm">#{id}</p><p className="text-sm">Date: {date}</p></div></div>
                <div className="mb-8"><p><strong>Patient Name:</strong> {patient.name}</p><p><strong>Mobile:</strong> {patient.mobile}</p></div>
                <table className="w-full text-left text-sm mb-8 border-collapse"><thead><tr className="bg-slate-100 border-b border-slate-300"><th className="p-3">Item Description</th><th className="p-3 text-center">Qty</th><th className="p-3 text-right">Unit Price</th><th className="p-3 text-right">Amount</th></tr></thead><tbody>{items.map((item, i) => (<tr key={i} className="border-b border-slate-200"><td className="p-3">{item.name} <span className="text-xs text-slate-500">({item.type})</span></td><td className="p-3 text-center">{item.qty}</td><td className="p-3 text-right">₹{item.price}</td><td className="p-3 text-right">₹{(item.price * item.qty).toFixed(2)}</td></tr>))}</tbody></table>
                <div className="flex justify-end mb-12"><div className="w-1/3 border-t-2 border-slate-800 pt-2"><div className="flex justify-between text-xl font-bold"><span>Grand Total:</span><span>₹{total.toFixed(2)}</span></div></div></div>
                <div className="absolute bottom-12 left-12 right-12 text-center text-xs text-slate-500"><p>Served by: {pharmacist?.name}</p><p>Thank you for choosing GraminCare. Get well soon!</p></div>
            </div>
        </div>
    );
};

export default PharmacyPrintTemplate;
