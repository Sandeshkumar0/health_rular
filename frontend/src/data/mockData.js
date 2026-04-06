export const INITIAL_DOCTORS = [
    { id: 1, name: "Dr. Rajesh Kumar", dept: "General Physician", degree: "MBBS, MD", regNo: "KMC-44922", experience: "12 Yrs", rating: 4.8, image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&fit=crop", password: "1" },
    { id: 2, name: "Dr. Priya Desai", dept: "Pediatrics", degree: "MBBS, DCH", regNo: "KMC-22109", experience: "8 Yrs", rating: 4.9, image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200&h=200&fit=crop", password: "2" },
    { id: 3, name: "Dr. Anjali Singh", dept: "Gynecology", degree: "MBBS, MS", regNo: "KMC-88210", experience: "15 Yrs", rating: 5.0, image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=200&h=200&fit=crop", password: "3" },
    { id: 4, name: "Dr. Vikram Seth", dept: "Cardiology", degree: "MD, DM", regNo: "KMC-11002", experience: "20 Yrs", rating: 4.9, image: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=200&h=200&fit=crop", password: "4" },
    { id: 5, name: "Dr. Neha Gupta", dept: "Dermatology", degree: "MD (Derma)", regNo: "KMC-33211", experience: "6 Yrs", rating: 4.7, image: "https://images.unsplash.com/photo-1614608682850-e0d6ed316d47?w=200&h=200&fit=crop", password: "5" }
];

export const INITIAL_PATIENTS = [
    { id: "UHID-1001", name: "Ramesh Pawar", age: 45, gender: "Male", mobile: "9876543210", password: "123" },
    { id: "UHID-1002", name: "Sita Devi", age: 62, gender: "Female", mobile: "9876543211", password: "123" },
    { id: "UHID-1003", name: "Rahul Singh", age: 10, gender: "Male", mobile: "9876543212", password: "123" }
];

export const INITIAL_AMBULANCES = [
    { id: 'AMB-01', driver: 'Raju Bhai', mobile: '9876500001', password: '123', status: 'Available', location: 'Main Gate' },
    { id: 'AMB-02', driver: 'Somesh Kumar', mobile: '9876500002', password: '123', status: 'On Duty', location: 'Sector 4' }
];

export const INITIAL_PHARMACISTS = [
    { id: 'PH-01', name: 'Suresh Chemist', mobile: '9876500003', password: '123' }
];

export const INITIAL_PHARMACY_INVENTORY = [
    { id: 1, name: 'Paracetamol 650mg', stock: 500, price: 2.5, type: 'Tablet' },
    { id: 2, name: 'Azithromycin 500mg', stock: 100, price: 15, type: 'Tablet' },
    { id: 3, name: 'Cough Syrup', stock: 50, price: 85, type: 'Syrup' },
    { id: 4, name: 'Insulin Glargine', stock: 20, price: 450, type: 'Injection' },
    { id: 5, name: 'Amoxicillin 500mg', stock: 200, price: 10, type: 'Capsule' }
];

export const REVENUE_DATA = [
    { month: 'Jan', value: 45000 }, { month: 'Feb', value: 52000 }, { month: 'Mar', value: 48000 },
    { month: 'Apr', value: 61000 }, { month: 'May', value: 55000 }, { month: 'Jun', value: 67000 }
];
