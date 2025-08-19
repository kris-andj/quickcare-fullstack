import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { format } from 'date-fns';
import { useAuth } from './context/AuthContext'; 

const PanelContainer = styled.div`
  max-width: 1100px;
  margin: 0 auto;
  padding: 30px 20px;
  background: #f8f0f6;
  border-radius: 10px;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 32px;
  th, td {
    border: 1px solid #d5006d;
    padding: 8px;
    text-align: left;
  }
  th {
    background: #d5006d;
    color: #fff;
  }
`;

const Button = styled.button`
  background-color: #d5006d;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 6px 12px;
  margin: 0 4px;
  cursor: pointer;
  &:hover {
    background-color: #a4004f;
  }
`;

const AdminPanel = () => {
  const { user } = useAuth(); 

  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);

  const getAuthHeader = () => {
    const token = localStorage.getItem('userToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const fetchData = async () => {
    try {
      const resUsers = await fetch('http://localhost:5000/api/users', {
        headers: getAuthHeader(),
      });
      const dataUsers = await resUsers.json();
      setDoctors(dataUsers.filter(user => user.role === 'doctor'));

      const resAppointments = await fetch('http://localhost:5000/api/appointments', {
        headers: getAuthHeader(),
      });
      const dataAppointments = await resAppointments.json();
      setAppointments(dataAppointments);

      const resPrescriptions = await fetch('http://localhost:5000/api/prescriptions', {
        headers: getAuthHeader(),
      });
      const dataPrescriptions = await resPrescriptions.json();
      setPrescriptions(dataPrescriptions);

    } catch (error) {
      console.error("Greška pri dohvatanju podataka u Admin Panelu:", error);
      alert("Nije moguće dohvatiti podatke. Proverite prijavu i da li server radi.");
    }
  };

  useEffect(() => {
    if (user && user.role === 'admin') {
        fetchData();
    }
  }, [user]);

  const handleApprove = async (_id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/users/${_id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify({ approved: true })
      });

      if (response.ok) {
        setDoctors(doctors.map(d => (d._id === _id ? { ...d, approved: true } : d)));
        alert("Doktor uspešno odobren!");
      } else {
        const errorData = await response.json();
        alert(errorData.message || "Greška pri odobravanju doktora.");
      }
    } catch (error) {
      console.error("Greška pri odobravanju doktora:", error);
      alert("Mrežna greška pri odobravanju doktora.");
    }
  };

  const handleDeleteDoctor = async (_id) => {
    if (window.confirm("Da li ste sigurni da želite da obrišete ovog doktora?")) {
        try {
            const response = await fetch(`http://localhost:5000/api/users/${_id}`, {
                method: 'DELETE',
                headers: getAuthHeader(),
            });

            if (response.ok) {
                setDoctors(doctors.filter(d => d._id !== _id));
                alert("Doktor uspešno obrisan!");
            } else {
                const errorData = await response.json();
                alert(errorData.message || "Greška pri brisanju doktora.");
            }
        } catch (error) {
            console.error("Greška pri brisanju doktora:", error);
            alert("Mrežna greška pri brisanju doktora.");
        }
    }
  };

  const handleDeleteAppointment = async (_id) => {
    if (window.confirm("Da li ste sigurni da želite da obrišete ovaj pregled?")) {
        try {
            const response = await fetch(`http://localhost:5000/api/appointments/${_id}`, {
                method: 'DELETE',
                headers: getAuthHeader(),
            });

            if (response.ok) {
                setAppointments(appointments.filter(a => a._id !== _id));
                alert("Pregled uspešno obrisan!");
            } else {
                const errorData = await response.json();
                alert(errorData.message || "Greška pri brisanju pregleda.");
            }
        } catch (error) {
            console.error("Greška pri brisanju pregleda:", error);
            alert("Mrežna greška pri brisanju pregleda.");
        }
    }
  };

  const handleDeletePrescription = async (_id) => {
    if (window.confirm("Da li ste sigurni da želite da obrišete ovaj recept?")) {
        try {
            const response = await fetch(`http://localhost:5000/api/prescriptions/${_id}`, {
                method: 'DELETE',
                headers: getAuthHeader(),
            });

            if (response.ok) {
                setPrescriptions(prescriptions.filter(p => p._id !== _id));
                alert("Recept uspešno obrisan!");
            } else {
                const errorData = await response.json();
                alert(errorData.message || "Greška pri brisanju recepta.");
            }
        } catch (error) {
            console.error("Greška pri brisanju recepta:", error);
            alert("Mrežna greška pri brisanju recepta.");
        }
    }
  };

  const isAppointmentExpired = (dateString) => {
    return new Date(dateString) < new Date();
  };

  const isPrescriptionExpired = (expirationDateString) => {
    return new Date(expirationDateString) < new Date();
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    if (isNaN(date)) return 'Nevažeći datum';
    return format(date, 'dd.MM.yyyy. HH:mm');
  };


  return (
    <PanelContainer>
      <h1>Admin Panel</h1>

      <h2>Doctors (Approval)</h2>
      <Table>
        <thead>
          <tr>
            <th>Name</th><th>Email</th><th>Specialization</th><th>License</th><th>Status</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {doctors.map(doc => (
            <tr key={doc._id}>
              <td>{doc.name}</td><td>{doc.email}</td><td>{doc.specialization}</td><td>{doc.license}</td>
              <td>{doc.approved ? "Approved" : "Pending"}</td>
              <td>
                {!doc.approved && (
                  <Button onClick={() => handleApprove(doc._id)}>Approve</Button>
                )}
                <Button onClick={() => handleDeleteDoctor(doc._id)}>Delete</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <h2>Appointments</h2>
      <Table>
        <thead>
          <tr>
            <th>Patient</th><th>Doctor</th><th>Date</th><th>Status</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {appointments.map(app => (
            <tr key={app._id}>
              <td>{app.patientId ? app.patientId.name : 'N/A'}</td>
              <td>{app.doctorId ? app.doctorId.name : 'N/A'}</td>
              <td>{formatDate(app.date)}</td>
              <td>{app.status}</td>
              <td>
                {(isAppointmentExpired(app.date) || app.status === 'canceled' || app.status === 'rejected') && (
                  <Button onClick={() => handleDeleteAppointment(app._id)}>Delete</Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <h2>Prescriptions</h2>
      <Table>
        <thead>
          <tr>
            <th>User</th><th>Medication</th><th>Dosage</th><th>Status</th><th>Expiration Date</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {prescriptions.map(pres => (
            <tr key={pres._id}>
              <td>{pres.userId ? pres.userId.name : 'N/A'}</td>
              <td>{pres.medication}</td>
              <td>{pres.dosage}</td>
              <td>{pres.status}</td>
              <td>{formatDate(pres.expirationDate)}</td>
              <td>
                {(isPrescriptionExpired(pres.expirationDate) || pres.status === 'rejected') && (
                  <Button onClick={() => handleDeletePrescription(pres._id)}>Delete</Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </PanelContainer>
  );
};

export default AdminPanel;