import { useMemo, useState } from 'react';
import LucideIcon from '../../components/common/LucideIcon';
import useAdminAI from '../hooks/useAdminAI';
import AIInsightCard from './AIInsightCard';
import {
  ADMIN_BILLING_INSURANCE,
  ADMIN_DEPARTMENTS,
  ADMIN_DISEASE_TRENDS,
  ADMIN_DOCTOR_PERFORMANCE,
  ADMIN_DOCTOR_STAFF,
  ADMIN_PATIENT_FLOW,
  ADMIN_PATIENT_SATISFACTION,
} from '../data/adminOperationsMockData';

const DOCTOR_FORM_DEFAULT = {
  id: '',
  name: '',
  department: 'General Medicine',
  specialization: '',
  shift: '09:00 AM - 03:00 PM',
  availability: 'Available',
  leave: 'None',
  patientsHandled: 0,
  cancellations: 0,
};

const DEPARTMENT_FORM_DEFAULT = {
  id: '',
  name: '',
  capacity: 20,
  occupancy: 0,
  currentQueue: 0,
};

export default function AdminOperationsSection() {
  const [doctors, setDoctors] = useState(ADMIN_DOCTOR_STAFF);
  const [departments, setDepartments] = useState(ADMIN_DEPARTMENTS);
  const [patientFlow] = useState(ADMIN_PATIENT_FLOW);
  const [trendView, setTrendView] = useState('weekly');
  const [doctorForm, setDoctorForm] = useState(DOCTOR_FORM_DEFAULT);
  const [departmentForm, setDepartmentForm] = useState(DEPARTMENT_FORM_DEFAULT);
  const [editingDoctorId, setEditingDoctorId] = useState('');
  const [editingDepartmentId, setEditingDepartmentId] = useState('');
  const [billingFilter, setBillingFilter] = useState({
    status: 'all',
    department: 'all',
    search: '',
  });

  const filteredBills = useMemo(
    () =>
      ADMIN_BILLING_INSURANCE.filter((bill) => {
        const statusMatch = billingFilter.status === 'all' || bill.status === billingFilter.status;
        const departmentMatch = billingFilter.department === 'all' || bill.department === billingFilter.department;
        const searchMatch =
          !billingFilter.search ||
          `${bill.patient} ${bill.doctor} ${bill.department}`.toLowerCase().includes(billingFilter.search.toLowerCase());
        return statusMatch && departmentMatch && searchMatch;
      }),
    [billingFilter.department, billingFilter.search, billingFilter.status],
  );

  const bedsOccupied = useMemo(
    () => patientFlow.filter((item) => item.bed !== 'Released').length,
    [patientFlow],
  );

  const averageWaitPerDepartment = useMemo(() => {
    return departments.map((department) => {
      const entries = patientFlow.filter((patient) => patient.department === department.name && patient.waitMinutes > 0);
      const averageWait = entries.length
        ? Math.round(entries.reduce((sum, patient) => sum + patient.waitMinutes, 0) / entries.length)
        : 0;
      return {
        department: department.name,
        averageWait,
      };
    });
  }, [departments, patientFlow]);

  const adminAIContext = useMemo(
    () => ({
      doctors,
      departments,
      patientFlow,
      billing: filteredBills,
      diseaseTrends: ADMIN_DISEASE_TRENDS[trendView],
      performance: ADMIN_DOCTOR_PERFORMANCE,
      satisfaction: ADMIN_PATIENT_SATISFACTION,
    }),
    [departments, doctors, filteredBills, patientFlow, trendView],
  );

  const scheduleInsight = useAdminAI(
    'Suggest optimal schedule based on patient load patterns and doctor availability history',
    adminAIContext,
    [doctors],
  );

  const departmentInsight = useAdminAI(
    'Flag understaffed departments based on current patient queue vs available doctors',
    adminAIContext,
    [departments, patientFlow],
  );

  const surgeInsight = useAdminAI(
    'Predict patient surge for next 24-48 hours and flag capacity risks proactively',
    adminAIContext,
    [patientFlow, departments],
  );

  const analyticsInsight = useAdminAI(
    'Summarize weekly analytics in plain English',
    adminAIContext,
    [trendView],
  );

  const billingInsight = useAdminAI(
    'Flag unusual billing patterns or potential claim rejections before submission, with reason and suggested fix',
    adminAIContext,
    [filteredBills],
  );

  const upsertDoctor = () => {
    if (!doctorForm.name.trim()) return;

    if (editingDoctorId) {
      setDoctors((prev) =>
        prev.map((doctor) =>
          doctor.id === editingDoctorId ? { ...doctor, ...doctorForm, patientsHandled: Number(doctorForm.patientsHandled || 0), cancellations: Number(doctorForm.cancellations || 0) } : doctor,
        ),
      );
    } else {
      setDoctors((prev) => [
        {
          ...doctorForm,
          id: `DR-${Date.now()}`,
          patientsHandled: Number(doctorForm.patientsHandled || 0),
          cancellations: Number(doctorForm.cancellations || 0),
        },
        ...prev,
      ]);
    }

    setDoctorForm(DOCTOR_FORM_DEFAULT);
    setEditingDoctorId('');
  };

  const startDoctorEdit = (doctor) => {
    setEditingDoctorId(doctor.id);
    setDoctorForm(doctor);
  };

  const deactivateDoctor = (doctorId) => {
    setDoctors((prev) =>
      prev.map((doctor) =>
        doctor.id === doctorId ? { ...doctor, availability: 'Deactivated', leave: 'Inactive' } : doctor,
      ),
    );
  };

  const upsertDepartment = () => {
    if (!departmentForm.name.trim()) return;

    if (editingDepartmentId) {
      setDepartments((prev) =>
        prev.map((department) =>
          department.id === editingDepartmentId
            ? {
                ...department,
                ...departmentForm,
                capacity: Number(departmentForm.capacity || 0),
                occupancy: Number(departmentForm.occupancy || 0),
                currentQueue: Number(departmentForm.currentQueue || 0),
              }
            : department,
        ),
      );
    } else {
      setDepartments((prev) => [
        {
          ...departmentForm,
          id: `DEP-${Date.now()}`,
          doctors: [],
          capacity: Number(departmentForm.capacity || 0),
          occupancy: Number(departmentForm.occupancy || 0),
          currentQueue: Number(departmentForm.currentQueue || 0),
        },
        ...prev,
      ]);
    }

    setDepartmentForm(DEPARTMENT_FORM_DEFAULT);
    setEditingDepartmentId('');
  };

  const startDepartmentEdit = (department) => {
    setEditingDepartmentId(department.id);
    setDepartmentForm({
      id: department.id,
      name: department.name,
      capacity: department.capacity,
      occupancy: department.occupancy,
      currentQueue: department.currentQueue,
    });
  };

  return (
    <div className="admin-ext-page">
      <section className="admin-card">
        <div className="admin-card__header">
          <h3>Doctor & Staff Management</h3>
          <span className="admin-badge">{doctors.length} doctors</span>
        </div>

        <div className="admin-ext-grid admin-ext-grid--two">
          <div className="admin-ext-form-card">
            <div className="admin-ext-section-title">Add / Edit Doctor</div>
            <div className="admin-ext-form-grid">
              <input value={doctorForm.name} onChange={(event) => setDoctorForm((prev) => ({ ...prev, name: event.target.value }))} placeholder="Doctor name" />
              <input value={doctorForm.specialization} onChange={(event) => setDoctorForm((prev) => ({ ...prev, specialization: event.target.value }))} placeholder="Specialization" />
              <input value={doctorForm.department} onChange={(event) => setDoctorForm((prev) => ({ ...prev, department: event.target.value }))} placeholder="Department" />
              <input value={doctorForm.shift} onChange={(event) => setDoctorForm((prev) => ({ ...prev, shift: event.target.value }))} placeholder="Shift timing" />
              <select value={doctorForm.availability} onChange={(event) => setDoctorForm((prev) => ({ ...prev, availability: event.target.value }))}>
                <option value="Available">Available</option>
                <option value="Busy">Busy</option>
                <option value="On Leave">On Leave</option>
              </select>
              <input value={doctorForm.leave} onChange={(event) => setDoctorForm((prev) => ({ ...prev, leave: event.target.value }))} placeholder="Leave info" />
            </div>
            <div className="admin-ext-actions">
              <button type="button" className="admin-export-btn" onClick={upsertDoctor}>
                {editingDoctorId ? 'Update Doctor' : 'Add Doctor'}
              </button>
            </div>
          </div>

          <AIInsightCard
            title="AI Schedule Insight"
            insight={scheduleInsight.insight}
            loading={scheduleInsight.loading}
            error={scheduleInsight.error}
            onRefresh={scheduleInsight.refresh}
          />
        </div>

        <div className="admin-table-wrap admin-ext-table-wrap">
          <table>
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Department</th>
                <th>Specialization</th>
                <th>Shift</th>
                <th>Availability</th>
                <th>Leave</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {doctors.map((doctor) => (
                <tr key={doctor.id}>
                  <td>{doctor.name}</td>
                  <td>{doctor.department}</td>
                  <td>{doctor.specialization}</td>
                  <td>{doctor.shift}</td>
                  <td>{doctor.availability}</td>
                  <td>{doctor.leave}</td>
                  <td>
                    <div className="admin-ext-inline-actions">
                      <button type="button" className="admin-ext-link-btn" onClick={() => startDoctorEdit(doctor)}>Edit</button>
                      <button type="button" className="admin-ext-link-btn is-danger" onClick={() => deactivateDoctor(doctor.id)}>Deactivate</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-card">
        <div className="admin-card__header">
          <h3>Department Management</h3>
          <span className="admin-badge">{departments.length} departments</span>
        </div>

        <div className="admin-ext-grid admin-ext-grid--two">
          <div className="admin-ext-form-card">
            <div className="admin-ext-section-title">Create / Edit Department</div>
            <div className="admin-ext-form-grid">
              <input value={departmentForm.name} onChange={(event) => setDepartmentForm((prev) => ({ ...prev, name: event.target.value }))} placeholder="Department name" />
              <input value={departmentForm.capacity} onChange={(event) => setDepartmentForm((prev) => ({ ...prev, capacity: event.target.value }))} placeholder="Capacity" />
              <input value={departmentForm.occupancy} onChange={(event) => setDepartmentForm((prev) => ({ ...prev, occupancy: event.target.value }))} placeholder="Occupancy" />
              <input value={departmentForm.currentQueue} onChange={(event) => setDepartmentForm((prev) => ({ ...prev, currentQueue: event.target.value }))} placeholder="Current queue" />
            </div>
            <div className="admin-ext-actions">
              <button type="button" className="admin-export-btn" onClick={upsertDepartment}>
                {editingDepartmentId ? 'Update Department' : 'Create Department'}
              </button>
            </div>
          </div>

          <AIInsightCard
            title="AI Department Insight"
            insight={departmentInsight.insight}
            loading={departmentInsight.loading}
            error={departmentInsight.error}
            onRefresh={departmentInsight.refresh}
          />
        </div>

        <div className="admin-ext-grid admin-ext-grid--three">
          {departments.map((department) => (
            <article key={department.id} className="admin-insight-card admin-ext-surface-card">
              <div className="admin-ext-section-title">{department.name}</div>
              <p className="admin-ext-surface-copy">Doctors: {department.doctors.join(', ') || 'Unassigned'}</p>
              <p className="admin-ext-surface-copy">Capacity: {department.occupancy}/{department.capacity}</p>
              <p className="admin-ext-surface-copy">Queue: {department.currentQueue}</p>
              <div className="admin-ext-inline-actions">
                <button type="button" className="admin-ext-link-btn" onClick={() => startDepartmentEdit(department)}>Edit</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="admin-card">
        <div className="admin-card__header">
          <h3>Patient Flow Tracking</h3>
          <span className="admin-badge">{patientFlow.length} active flow records</span>
        </div>

        <div className="admin-ext-grid admin-ext-grid--two">
          <AIInsightCard
            title="AI Surge Prediction"
            insight={surgeInsight.insight}
            loading={surgeInsight.loading}
            error={surgeInsight.error}
            onRefresh={surgeInsight.refresh}
          />

          <div className="admin-ext-stat-grid">
            <article className="admin-summary-card">
              <p className="admin-summary-card__label">Beds Occupied</p>
              <h3>{bedsOccupied}</h3>
              <span>Across ICU and ward tracking</span>
            </article>
            {averageWaitPerDepartment.map((entry) => (
              <article key={entry.department} className="admin-summary-card">
                <p className="admin-summary-card__label">{entry.department}</p>
                <h3>{entry.averageWait} min</h3>
                <span>Average wait time</span>
              </article>
            ))}
          </div>
        </div>

        <div className="admin-table-wrap admin-ext-table-wrap">
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Department</th>
                <th>Status</th>
                <th>Wait Time</th>
                <th>Bed / Capacity</th>
              </tr>
            </thead>
            <tbody>
              {patientFlow.map((entry) => (
                <tr key={entry.id}>
                  <td>{entry.patientName}</td>
                  <td>{entry.department}</td>
                  <td>{entry.status}</td>
                  <td>{entry.waitMinutes} min</td>
                  <td>{entry.bed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-card">
        <div className="admin-card__header">
          <h3>Analytics Dashboard</h3>
          <div className="admin-ext-inline-actions">
            <button type="button" className={`admin-ext-link-btn ${trendView === 'weekly' ? 'is-active' : ''}`} onClick={() => setTrendView('weekly')}>Weekly</button>
            <button type="button" className={`admin-ext-link-btn ${trendView === 'monthly' ? 'is-active' : ''}`} onClick={() => setTrendView('monthly')}>Monthly</button>
          </div>
        </div>

        <AIInsightCard
          title="AI Weekly Analytics Summary"
          insight={analyticsInsight.insight}
          loading={analyticsInsight.loading}
          error={analyticsInsight.error}
          onRefresh={analyticsInsight.refresh}
        />

        <div className="admin-ext-grid admin-ext-grid--three">
          <article className="admin-card admin-ext-inner-card">
            <div className="admin-card__header"><h3>Disease Trends</h3></div>
            <div className="admin-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Period</th>
                    <th>Fever</th>
                    <th>Hypertension</th>
                    <th>Diabetes</th>
                  </tr>
                </thead>
                <tbody>
                  {ADMIN_DISEASE_TRENDS[trendView].map((item) => (
                    <tr key={item.label}>
                      <td>{item.label}</td>
                      <td>{item.fever}</td>
                      <td>{item.hypertension}</td>
                      <td>{item.diabetes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article className="admin-card admin-ext-inner-card">
            <div className="admin-card__header"><h3>Doctor Performance</h3></div>
            <div className="admin-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Doctor</th>
                    <th>Avg Time</th>
                    <th>Satisfaction</th>
                    <th>Cases</th>
                  </tr>
                </thead>
                <tbody>
                  {ADMIN_DOCTOR_PERFORMANCE.map((item) => (
                    <tr key={item.id}>
                      <td>{item.doctor}</td>
                      <td>{item.avgConsultationTime}</td>
                      <td>{item.satisfactionScore}</td>
                      <td>{item.casesHandled}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article className="admin-card admin-ext-inner-card">
            <div className="admin-card__header"><h3>Patient Satisfaction</h3></div>
            <ul className="admin-note-list">
              {ADMIN_PATIENT_SATISFACTION.map((item) => (
                <li key={item.id}>
                  <strong>{item.area} - {item.rating}/5</strong>
                  <p>{item.feedback}</p>
                  <span>{item.sentiment}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section className="admin-card">
        <div className="admin-card__header">
          <h3>Billing & Insurance Integration</h3>
          <span className="admin-badge">{filteredBills.length} bills</span>
        </div>

        <div className="admin-ext-billing-filters">
          <input
            value={billingFilter.search}
            onChange={(event) => setBillingFilter((prev) => ({ ...prev, search: event.target.value }))}
            placeholder="Filter by patient, doctor, department"
          />
          <select value={billingFilter.status} onChange={(event) => setBillingFilter((prev) => ({ ...prev, status: event.target.value }))}>
            <option value="all">All status</option>
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
            <option value="Insurance Claimed">Insurance Claimed</option>
          </select>
          <select value={billingFilter.department} onChange={(event) => setBillingFilter((prev) => ({ ...prev, department: event.target.value }))}>
            <option value="all">All departments</option>
            {departments.map((department) => (
              <option key={department.id} value={department.name}>{department.name}</option>
            ))}
          </select>
        </div>

        <AIInsightCard
          title="AI Billing Insight"
          insight={billingInsight.insight}
          loading={billingInsight.loading}
          error={billingInsight.error}
          onRefresh={billingInsight.refresh}
        />

        <div className="admin-table-wrap admin-ext-table-wrap">
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Department</th>
                <th>Date</th>
                <th>Bill Status</th>
                <th>Insurance</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {filteredBills.map((bill) => (
                <tr key={bill.id}>
                  <td>{bill.patient}</td>
                  <td>{bill.doctor}</td>
                  <td>{bill.department}</td>
                  <td>{bill.date}</td>
                  <td>{bill.status}</td>
                  <td>{bill.insuranceStatus}</td>
                  <td>Rs. {bill.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
