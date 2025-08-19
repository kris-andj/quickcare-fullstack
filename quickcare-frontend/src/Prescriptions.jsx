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

const PrescriptionsList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
`;

const PrescriptionCard = styled.li`
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(213, 0, 109, 0.08);
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Info = styled.div`
  display: flex;
  flex-direction: column;
`;

const StatusBadge = styled.span`
  padding: 6px 14px;
  border-radius: 16px;
  font-size: 0.95em;
  font-weight: 600;
  color: #fff;
  background: ${({ $status }) => 
    $status === 'active'
      ? '#1a7f1a'
      : $status === 'expired'
      ? '#d5006d'
      : $status === 'pending'
      ? '#ff9800'
      : $status === 'rejected'
      ? 'red'
      : '#888'};
  text-transform: capitalize;
  margin-left: 10px;
`;

const RenewButton = styled.button`
  background-color: #d5006d;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 8px 18px;
  cursor: pointer;
  font-weight: 500;
  font-size: 1em;
  transition: background-color 0.3s;
  margin-left: 12px;

  &:hover {
    background-color: #a4004f;
  }
`;

const DoctorMsg = styled.div`
  color: #d5006d;
  font-size: 0.95em;
  margin-top: 4px;
`;

const Prescriptions = () => { 
  const { user } = useAuth(); 

  const [prescriptions, setPrescriptions] = useState([]);

  const getAuthHeader = () => {
    const token = localStorage.getItem('userToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const fetchPrescriptions = async () => {
    try {
      
      const response = await fetch('http://localhost:5000/api/prescriptions/my', {
        headers: getAuthHeader(),
      });
      const data = await response.json();

      if (response.ok) {
        setPrescriptions(data);
      } else {
        alert(data.message || 'Greška pri dohvatanju recepata.');
        console.error('Failed to fetch prescriptions:', data);
      }
    } catch (error) {
      console.error('Network or server error:', error);
      alert('Mrežna greška pri dohvatanju recepata. Proverite da li je server pokrenut.');
    }
  };

  useEffect(() => {
    if (user && user.role === 'patient') {
      fetchPrescriptions();
    }
  }, [user]);

  const handleRenew = async (_id, medication) => { 
    try {
      const response = await fetch(`http://localhost:5000/api/prescriptions/renew/${_id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
      });

      const data = await response.json();

      if (response.ok) {
        alert(`Zahtev za produženje recepta "${medication}" uspešno poslat! (Status: ${data.status})`);
        setPrescriptions((prev) =>
          prev.map((p) => (p._id === _id ? { ...p, status: data.status, doctorMessage: data.doctorMessage } : p))
        );
      } else {
        alert(data.message || 'Greška pri slanju zahteva za produženje.');
        console.error('Failed to send renewal request:', data);
      }
    } catch (error) {
      console.error('Network or server error:', error);
      alert('Mrežna greška pri slanju zahteva za produženje.');
    }
  };

  return (
    <Container>
      <h2>My Prescriptions</h2>
      {prescriptions.length === 0 && <p>No prescriptions available.</p>}
      <PrescriptionsList>
        {prescriptions.map((prescription) => (
          <PrescriptionCard key={prescription._id}> 
            <Info>
              <span>
                <b>{prescription.medication}</b> – {prescription.dosage}
                <StatusBadge $status={prescription.status}>
                  {prescription.status}
                </StatusBadge>
              </span>
              {prescription.expirationDate && (
                <span style={{ fontSize: '0.9em', color: '#555', marginTop: '4px' }}>
                  Expires: {format(new Date(prescription.expirationDate), 'dd.MM.yyyy.')}
                </span>
              )}
              {prescription.doctorMessage && (
                <DoctorMsg>Doctor's message: {prescription.doctorMessage}</DoctorMsg>
              )}
            </Info>
            {(prescription.status === 'expired' || prescription.status === 'rejected') && (
              <RenewButton onClick={() => handleRenew(prescription._id, prescription.medication)}>
                Renew prescription
              </RenewButton>
            )}
          </PrescriptionCard>
        ))}
      </PrescriptionsList>
    </Container>
  );
};

export default Prescriptions;