import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { format } from 'date-fns';
import { useAuth } from './context/AuthContext'; 

const Container = styled.div`
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
  border: 1px solid #d5006d;
  border-radius: 8px;
  background-color: #f8f0f6;
`;

const AppointmentsList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
`;

const AppointmentCard = styled.li`
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(213, 0, 109, 0.08);
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const DateText = styled.span`
  font-weight: 500;
  color: #d5006d;
`;

const StatusBadge = styled.span`
  padding: 6px 14px;
  border-radius: 16px;
  font-size: 0.95em;
  font-weight: 600;
  color: #fff;
  background: ${({ $status }) => 
    $status === 'confirmed'
      ? '#1a7f1a'
      : $status === 'pending'
      ? '#ff9800'
      : $status === 'rejected'
      ? 'red'
      : '#888'};
  text-transform: capitalize;
  margin-left: 10px;
`;

const StatusText = styled.span`
  margin-left: 10px;
  font-size: 0.98em;
  font-weight: 500;
  color: ${({ $status }) =>
    $status === 'confirmed'
      ? '#1a7f1a'
      : $status === 'pending'
      ? '#ff9800'
      : $status === 'rejected'
      ? 'red'
      : '#888'};
`;

const MyAppointments = () => { 
  const { user } = useAuth(); 

  const [appointments, setAppointments] = useState([]);

  const getAuthHeader = () => {
    const token = localStorage.getItem('userToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const fetchAppointments = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/appointments/my', {
        headers: getAuthHeader(),
      });
      const data = await response.json();

      if (response.ok) {
        setAppointments(data);
      } else {
        alert(data.message || 'Greška pri dohvatanju pregleda.');
        console.error('Failed to fetch appointments:', data);
      }
    } catch (error) {
      console.error('Network or server error:', error);
      alert('Mrežna greška pri dohvatanju pregleda. Proverite da li je server pokrenut.');
    }
  };

  useEffect(() => {
    if (user && user.role === 'patient') {
      fetchAppointments();
    }
  }, [user]);

  const getStatusText = (status) => {
    if (status === 'confirmed') return 'Your appointment is confirmed.';
    if (status === 'rejected') return 'Rejected, please schedule again.';
    if (status === 'canceled') return 'Your appointment has been canceled.';
    if (status === 'pending') return 'Waiting for doctor confirmation.';
    return '';
  };

  return (
    <Container>
      <h2>My Appointments</h2>
      {appointments.length === 0 && <p>No scheduled appointments.</p>}
      <AppointmentsList>
        {appointments.map((a) => (
          <AppointmentCard key={a._id}>
            <DateText>
              {a.date && !isNaN(new Date(a.date).getTime())
                ? format(new Date(a.date), 'dd.MM.yyyy. HH:mm')
                : 'Unknown date'}
            </DateText>
            <div>
              <StatusBadge $status={a.status}>{a.status}</StatusBadge>
              <StatusText $status={a.status}>{getStatusText(a.status)}</StatusText>
              {a.doctorMessage && a.status === 'rejected' && (
                  <p style={{ fontSize: '0.9em', color: '#555', marginTop: '5px' }}>
                      Doctor's note: {a.doctorMessage}
                  </p>
              )}
            </div>
          </AppointmentCard>
        ))}
      </AppointmentsList>
    </Container>
  );
};

export default MyAppointments;