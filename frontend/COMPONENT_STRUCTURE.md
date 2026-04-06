# 🏗️ GraminCare Hospital - Modular Component Structure

## 📁 Project Structure

```
src/
├── App.jsx                      # Main app entry point (simplified)
├── main.jsx                     # Vite entry point
├── index.css                    # Global styles
│
├── context/
│   └── AppContext.jsx           # Global state management (Context API)
│
├── data/
│   └── mockData.js              # All mock data (doctors, patients, medicines, etc.)
│
├── styles/
│   └── GlobalStyles.jsx         # Shared CSS animations & themes
│
├── components/
│   ├── common/                  # Reusable components
│   │   ├── Header.jsx           # Navigation header
│   │   ├── LucideIcon.jsx       # Icon wrapper component
│   │   └── AgenticChatbot.jsx   # AI assistant chatbot
│   │
│   └── views/                   # Page components
│       ├── LandingView.jsx      # Login page
│       ├── PatientRegister.jsx  # Patient registration
│       ├── PatientDashboard.jsx # Patient home
│       ├── DoctorDashboard.jsx  # Doctor home
│       ├── SymptomChecker.jsx   # AI symptom analyzer
│       ├── ConsultationView.jsx # Video consultation UI
│       ├── PharmacyDashboard.jsx # Medicine inventory & billing
│       ├── PharmacyPrintTemplate.jsx # Invoice generation
│       ├── AmbulanceDashboard.jsx   # Fleet management
│       ├── AdminDashboard.jsx   # Admin control panel
│       └── PrescriptionPrintTemplate.jsx # Doctor's prescription
```

## 🎯 Component Breakdown

### **Common Components** (`src/components/common/`)

| Component | Purpose | Props |
|-----------|---------|-------|
| **Header** | Top navigation bar | - |
| **LucideIcon** | Dynamic icon renderer | `name`, `className` |
| **AgenticChatbot** | AI chat widget | - |

### **View Components** (`src/components/views/`)

| Component | Route | User Role | Features |
|-----------|-------|-----------|----------|
| **LandingView** | `/` | All | Login/Register gateway |
| **PatientDashboard** | `/patient-dash` | Patient | Appointments, health records |
| **DoctorDashboard** | `/doctor-dash` | Doctor | Manage appointments, prescriptions |
| **SymptomChecker** | `/symptom-check` | Patient | AI diagnosis & doctor matching |
| **ConsultationView** | `/consultation` | Patient | Video call interface |
| **PharmacyDashboard** | `/pharmacy-dash` | Pharmacist | Inventory + POS billing |
| **AmbulanceDashboard** | `/ambulance-dash` | Driver | Fleet tracking & status |
| **AdminDashboard** | `/admin-dash` | Admin | User management, analytics |
| **PatientRegister** | `/register` | Guest | Self-registration form |

## 🔄 Data Flow

```
App.jsx
  └── AppProvider (Context)
       ├── useReducer/useState for state
       ├── Header (display user info)
       ├── Main (router - renders current view)
       │    └── Views (all page components)
       ├── Print Templates (hidden rendering)
       └── AgenticChatbot (fixed position)
```

## 📦 State Management

**Global state** managed in `src/context/AppContext.jsx`:
- `userRole` - Current user type (patient, doctor, pharmacist, ambulance, admin, null)
- `currentView` - Active page/route
- `currentUser` - Logged in user object
- `doctors` - List of all doctors
- `patients` - List of all patients
- `appointments` - Booking records
- `pharmacy` - Medicine inventory
- `pharmacists` - Pharmacy staff
- `ambulances` - Fleet data

## 🎨 Styling

- **Tailwind CSS** - All UI components use utility classes
- **Global Animations** - Defined in `src/styles/GlobalStyles.jsx`
  - `.slide-in` - Page transition animation
  - `.ai-pulse` - AI avatar breathing effect

## 🔐 Authentication

**Demo Credentials** (hardcoded in mockData):
```
👤 Patient:    Mobile: 9876543210  |  Pass: 123
👨‍⚕️ Doctor:     ID: 1              |  Pass: 1
💊 Pharmacist: Mobile: 9876500003  |  Pass: 123
🚑 Ambulance:  Mobile: 9876500001  |  Pass: 123
👮 Admin:      Username: admin     |  Pass: admin
```

## 🚀 How to Build

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview build
npm run preview
```

## 📱 Responsive Features

- Mobile-first design (Tailwind)
- Grid layouts adapt to screen size
- Touch-friendly buttons & inputs
- Modal dialogs work on all devices

## 🔌 APIs & Integrations

**Currently using:**
- ✅ React Context API for state
- ✅ Lucide React for icons
- ✅ Tailwind CSS for styling
- ✅ HTML2Canvas for screenshot-to-image export
- ✅ jsPDF for PDF generation (CDN)

**Ready to integrate:**
- [ ] WebRTC for video consultation
- [ ] Socket.io for real-time updates
- [ ] OpenAI/LLM for AI symptom checking
- [ ] Google Maps for ambulance tracking
- [ ] Stripe/Razorpay for payments
- [ ] Firebase/Supabase for backend

## 📝 Key Features

### 🏥 Patient Flow
1. Register or login
2. Use AI Symptom Checker
3. View suggested doctors
4. Book appointment
5. Join video consultation
6. Download prescription

### 👨‍⚕️ Doctor Flow
1. Login
2. View pending requests
3. Accept/Decline appointments
4. Record voice prescription
5. Download patient records

### 💊 Pharmacist Flow
1. Login
2. Manage inventory
3. Process POS billing
4. Generate invoices (PNG/PDF)
5. Track stock levels

### 🚑 Ambulance Flow
1. Login
2. Toggle availability status
3. View location
4. Track emergency requests

### 🛡️ Admin Flow
1. Dashboard overview (KPIs)
2. Add/remove doctors
3. Register patients
4. Manage pharmacists
5. Track ambulances
6. View revenue analytics

## 💡 Future Enhancements

- [ ] Multi-language support (Hindi, English, Regional)
- [ ] Voice input/output for accessibility
- [ ] Prescription to pharmacy auto-sync
- [ ] Payment gateway integration
- [ ] SMS/Email notifications
- [ ] Appointment reminders
- [ ] Medical history storage
- [ ] Lab test ordering system
- [ ] Insurance claim management

---

**Server**: http://localhost:5175/  
**Framework**: React 19 + Vite  
**Styling**: Tailwind CSS  
**Icons**: Lucide React  
**State**: Context API
