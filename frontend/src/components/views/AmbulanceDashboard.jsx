import React, { useContext } from 'react';
import LucideIcon from '../common/LucideIcon';
import MesysLogo from '../common/MesysLogo';
import { AppContext } from '../../context/AppContext';
import AmbulanceSosAlertsPanel from './AmbulanceSosAlertsPanel';

const AmbulanceDashboard = ({ onLogout }) => {
    const { ambulances, setAmbulances, currentUser } = useContext(AppContext);
    const toggleStatus = (id) => setAmbulances(ambulances.map(a => a.id === id ? { ...a, status: a.status === 'Available' ? 'On Duty' : 'Available' } : a));
    
    return (
        <div
            className="slide-in fleet-page"
            style={{
                maxWidth: '1200px',
                margin: '0 auto',
                padding: '24px',
                minHeight: '100vh',
            }}
        >
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    position: 'relative',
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
                <div
                    style={{
                        position: 'absolute',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        color: '#eef5ff',
                        fontWeight: 900,
                        fontSize: '18px',
                        whiteSpace: 'nowrap',
                        pointerEvents: 'none',
                    }}
                >
                    Ambulance Dashboard
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: 'auto' }}>
                    {onLogout ? (
                        <button
                            type="button"
                            onClick={onLogout}
                            style={{
                                minHeight: '40px',
                                padding: '0 18px',
                                borderRadius: '12px',
                                border: '1px solid rgba(255,255,255,0.22)',
                                background: 'linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(214,233,255,0.18) 100%)',
                                color: '#ffffff',
                                fontWeight: 800,
                                fontSize: '15px',
                                cursor: 'pointer',
                                boxShadow: '0 10px 20px rgba(8, 35, 86, 0.16)',
                            }}
                        >
                            Logout
                        </button>
                    ) : null}
                </div>
            </div>
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '32px',
                    gap: '16px',
                    flexWrap: 'wrap',
                }}
            >
                <div>
                    <h2 style={{ fontSize: '44px', fontWeight: 900, color: '#0b3f91', margin: 0 }}>Ambulance Fleet</h2>
                    <p style={{ color: '#1456b8', fontWeight: 800, fontSize: '22px', margin: '8px 0 0' }}>
                        Welcome, {currentUser?.driver}
                    </p>
                </div>
                <div
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '12px 18px',
                        borderRadius: '14px',
                        background: 'rgba(207, 228, 255, 0.9)',
                        color: '#0b3f91',
                        fontWeight: 900,
                        fontSize: '16px',
                        border: '1px solid rgba(22, 95, 190, 0.18)',
                    }}
                >
                    <LucideIcon name="ambulance" className="w-5 h-5"/> Emergency Control
                </div>
            </div>
            <AmbulanceSosAlertsPanel currentUser={currentUser} setAmbulances={setAmbulances} />
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                    gap: '24px',
                }}
            >
                {ambulances.map(amb => (
                    <div
                        key={amb.id}
                        style={{
                            position: 'relative',
                            overflow: 'hidden',
                            padding: '24px',
                            borderRadius: '20px',
                            border: '1px solid rgba(18, 86, 190, 0.18)',
                            background: 'linear-gradient(180deg, rgba(238,246,255,0.78) 0%, rgba(224,238,255,0.68) 100%)',
                            boxShadow: '0 14px 28px rgba(15, 76, 165, 0.10)',
                            backdropFilter: 'blur(10px)',
                        }}
                    >
                        <div style={{ position: 'absolute', top: 0, left: 0, width: '5px', height: '100%', background: amb.status === 'Available' ? '#22c55e' : '#ef4444' }}></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '18px', gap: '12px' }}>
                            <div style={{ background: 'rgba(195, 223, 255, 0.95)', padding: '12px', borderRadius: '999px' }}>
                                <LucideIcon name="truck" className="w-6 h-6 text-blue-800"/>
                            </div>
                            <span
                                style={{
                                    padding: '8px 12px',
                                    borderRadius: '999px',
                                    fontSize: '12px',
                                    fontWeight: 900,
                                    background: amb.status === 'Available' ? '#dcfce7' : '#fee2e2',
                                    color: amb.status === 'Available' ? '#166534' : '#991b1b',
                                }}
                            >
                                {amb.status}
                            </span>
                        </div>
                        <h3 style={{ fontSize: '34px', lineHeight: 1.1, fontWeight: 900, color: '#0b3f91', margin: '0 0 8px' }}>{amb.id}</h3>
                        <p style={{ fontSize: '19px', fontWeight: 800, color: '#1456b8', margin: '0 0 18px' }}>Driver: {amb.driver}</p>
                        <div style={{ display: 'grid', gap: '10px', marginBottom: '24px', color: '#0b3f91', fontSize: '17px', fontWeight: 800 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><LucideIcon name="phone" className="w-4 h-4"/> {amb.mobile}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><LucideIcon name="map-pin" className="w-4 h-4"/> {amb.location}</div>
                        </div>
                        <button
                            onClick={()=>toggleStatus(amb.id)}
                            style={{
                                width: '100%',
                                minHeight: '48px',
                                border: 'none',
                                borderRadius: '14px',
                                fontWeight: 900,
                                fontSize: '17px',
                                color: '#ffffff',
                                cursor: 'pointer',
                                background: amb.status === 'Available'
                                    ? 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)'
                                    : 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
                                boxShadow: amb.status === 'Available'
                                    ? '0 10px 20px rgba(220,38,38,0.24)'
                                    : '0 10px 20px rgba(22,163,74,0.24)',
                            }}
                        >
                            {amb.status === 'Available' ? 'Dispatch Now' : 'Mark Available'}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AmbulanceDashboard;
