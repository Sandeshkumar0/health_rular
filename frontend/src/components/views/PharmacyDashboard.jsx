import React, { useContext, useState } from 'react';
import LucideIcon from '../common/LucideIcon';
import { AppContext } from '../../context/AppContext';

const PharmacyDashboard = () => {
    const { pharmacy, setPharmacy, currentUser, setPharmacyPrintData } = useContext(AppContext);
    const [activeTab, setActiveTab] = useState('inventory'); 
    const [search, setSearch] = useState("");
    const [cart, setCart] = useState([]);
    const [patientName, setPatientName] = useState("");
    const [patientMobile, setPatientMobile] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    
    const dispense = (id) => {
        setPharmacy(pharmacy.map(item => item.id === id ? { ...item, stock: Math.max(0, item.stock - 1) } : item));
    };

    const addToCart = (item) => {
        const existing = cart.find(i => i.id === item.id);
        if (existing) {
            setCart(cart.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
        } else {
            setCart([...cart, { ...item, qty: 1 }]);
        }
    };

    const removeFromCart = (id) => setCart(cart.filter(i => i.id !== id));
    
    const updateQty = (id, delta) => {
        setCart(cart.map(i => {
            if (i.id === id) return { ...i, qty: Math.max(1, i.qty + delta) };
            return i;
        }));
    };

    const calculateTotal = () => cart.reduce((acc, item) => acc + (item.price * item.qty), 0);

    const handleGenerateInvoice = async () => {
        if (!patientName || cart.length === 0) {
            alert("Please enter patient details and add items.");
            return;
        }
        const invoiceData = {
            id: `INV-${Date.now()}`,
            date: new Date().toLocaleDateString(),
            patient: { name: patientName, mobile: patientMobile },
            pharmacist: currentUser,
            items: cart,
            total: calculateTotal()
        };
        setPharmacyPrintData(invoiceData);
        setIsGenerating(true);
        setTimeout(async () => {
            const element = document.getElementById('pharmacy-print-area');
            if (element && window.html2canvas) {
                try {
                    const canvas = await window.html2canvas(element, { scale: 2 });
                    const link = document.createElement('a');
                    link.download = `Invoice_${invoiceData.id}.png`;
                    link.href = canvas.toDataURL();
                    link.click();
                } catch (e) {
                    console.error(e);
                } finally {
                    setIsGenerating(false);
                }
            } else {
                setIsGenerating(false);
                alert("PDF generation libraries not loaded yet. Please wait a moment.");
            }
        }, 500);
    };

    return (
        <div className="max-w-6xl mx-auto p-6 slide-in min-h-screen">
            <div className="flex justify-between items-center mb-8">
                <div><h2 className="text-3xl font-bold text-slate-800">Pharmacy Management</h2><p className="text-slate-500">Welcome, {currentUser?.name}</p></div>
                <div className="bg-emerald-100 text-emerald-800 px-4 py-2 rounded-lg font-bold flex items-center gap-2"><LucideIcon name="pill" className="w-5 h-5"/> Pharmacist Panel</div>
            </div>
            <div className="flex gap-4 mb-6 border-b border-slate-200">
                <button onClick={() => setActiveTab('inventory')} className={`pb-2 px-4 font-bold ${activeTab === 'inventory' ? 'border-b-2 border-emerald-600 text-emerald-600' : 'text-slate-500'}`}>Inventory</button>
                <button onClick={() => setActiveTab('billing')} className={`pb-2 px-4 font-bold ${activeTab === 'billing' ? 'border-b-2 border-emerald-600 text-emerald-600' : 'text-slate-500'}`}>Billing / POS</button>
            </div>
            {activeTab === 'inventory' && (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-4 border-b bg-slate-50 flex gap-4">
                        <div className="relative flex-1"><LucideIcon name="search" className="absolute left-3 top-3 w-4 h-4 text-slate-400"/><input className="w-full pl-10 p-2 border rounded-lg" placeholder="Search medicines..." value={search} onChange={e=>setSearch(e.target.value)} /></div>
                        <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold">+ New Stock</button>
                    </div>
                    <table className="w-full text-left"><thead className="bg-slate-50 text-slate-500 text-sm"><tr><th className="p-4">Medicine Name</th><th className="p-4">Type</th><th className="p-4">Stock</th><th className="p-4">Price</th><th className="p-4">Action</th></tr></thead><tbody>{pharmacy.filter(p => p.name.toLowerCase().includes(search.toLowerCase())).map(item => (<tr key={item.id} className="border-b hover:bg-slate-50"><td className="p-4 font-bold text-slate-800">{item.name}</td><td className="p-4"><span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs">{item.type}</span></td><td className="p-4"><span className={`font-bold ${item.stock < 30 ? 'text-red-600' : 'text-green-600'}`}>{item.stock} Units</span></td><td className="p-4">₹{item.price}</td><td className="p-4"><button onClick={()=>dispense(item.id)} className="bg-emerald-600 text-white px-3 py-1 rounded text-xs font-bold hover:bg-emerald-700">Dispense</button></td></tr>))}</tbody></table>
                </div>
            )}
            {activeTab === 'billing' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
                        <h3 className="font-bold mb-4">Select Medicines</h3>
                        <div className="relative mb-4"><LucideIcon name="search" className="absolute left-3 top-3 w-4 h-4 text-slate-400"/><input className="w-full pl-10 p-2 border rounded-lg" placeholder="Search to add..." value={search} onChange={e=>setSearch(e.target.value)} /></div>
                        <div className="space-y-2 max-h-96 overflow-y-auto">{pharmacy.filter(p => p.name.toLowerCase().includes(search.toLowerCase())).map(item => (<div key={item.id} className="flex justify-between items-center p-3 border rounded hover:bg-slate-50 cursor-pointer" onClick={() => addToCart(item)}><div><div className="font-bold text-sm">{item.name}</div><div className="text-xs text-slate-500">Stock: {item.stock} • ₹{item.price}</div></div><button className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs font-bold">Add</button></div>))}</div>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col">
                        <h3 className="font-bold mb-4">Current Invoice</h3>
                        <div className="mb-4 space-y-2"><input className="w-full p-2 border rounded" placeholder="Patient Name" value={patientName} onChange={e=>setPatientName(e.target.value)} /><input className="w-full p-2 border rounded" placeholder="Mobile Number" value={patientMobile} onChange={e=>setPatientMobile(e.target.value)} /></div>
                        <div className="flex-1 overflow-y-auto mb-4 border-t border-b py-2">{cart.length === 0 ? <p className="text-center text-slate-400 py-4">Cart is empty</p> : cart.map(item => (<div key={item.id} className="flex justify-between items-center py-2 border-b last:border-0"><div className="flex-1"><div className="font-bold text-sm">{item.name}</div><div className="text-xs text-slate-500">₹{item.price} x {item.qty}</div></div><div className="flex items-center gap-2"><button onClick={() => updateQty(item.id, -1)} className="p-1 bg-slate-100 rounded hover:bg-slate-200"><LucideIcon name="minus" className="w-3 h-3"/></button><span className="text-sm font-bold w-4 text-center">{item.qty}</span><button onClick={() => updateQty(item.id, 1)} className="p-1 bg-slate-100 rounded hover:bg-slate-200"><LucideIcon name="plus" className="w-3 h-3"/></button><button onClick={() => removeFromCart(item.id)} className="text-red-500 ml-2"><LucideIcon name="trash-2" className="w-4 h-4"/></button></div><div className="w-16 text-right font-bold text-sm">₹{item.price * item.qty}</div></div>))}</div>
                        <div className="flex justify-between items-center text-xl font-bold mb-4"><span>Total:</span><span>₹{calculateTotal().toFixed(2)}</span></div>
                        <button onClick={handleGenerateInvoice} disabled={isGenerating} className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 flex justify-center items-center gap-2">{isGenerating ? 'Generating...' : <><LucideIcon name="printer" className="w-5 h-5"/> Generate Invoice</>}</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PharmacyDashboard;
