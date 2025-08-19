import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { format } from 'date-fns';
import { useAuth } from './context/AuthContext'; 

const Container = styled.div`
  max-width: 500px;
  margin: 0 auto;
  padding: 20px;
  border: 1px solid #d5006d;
  border-radius: 8px;
  background-color: #f8f0f6;
`;

const RequestCard = styled.div`
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px #d5006d22;
  padding: 16px 20px;
  margin-bottom: 16px;
`;

const Button = styled.button`
  background-color: #d5006d;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 8px 18px;
  margin: 0 6px;
  cursor: pointer;
  font-weight: 500;
  font-size: 1em;
  transition: background-color 0.3s;

  &:hover {
    background-color: #a4004f;
  }
`;

const Input = styled.input`
  border: 1px solid #d5006d;
  border-radius: 4px;
  padding: 6px 10px;
  margin-right: 8px;
  margin-top: 6px;
`;

const PrescriptionRequests = () => { 
  const { user } = useAuth(); 

  const [requests, setRequests] = useState([]);
  const [messages, setMessages] = useState({});

  const getAuthHeader = () => {
    const token = localStorage.getItem('userToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const fetchRequests = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/prescriptions/my', {
        headers: getAuthHeader(),
      });
      const data = await response.json();

      if (response.ok) {
        setRequests(data.filter(req => ['pending', 'expired'].includes(req.status)));
      } else {
        alert(data.message || 'Greška pri dohvatanju zahteva za recepte.');
        console.error('Failed to fetch prescription requests:', data);
      }
    } catch (error) {
      console.error('Network or server error:', error);
      alert('Mrežna greška pri dohvatanju zahteva za recepte. Proverite da li je server pokrenut.');
    }
  };

  useEffect(() => {
    if (user && (user.role === 'admin' || (user.role === 'doctor' && user.specialization === 'General Medicine'))) {
      fetchRequests();
    }
  }, [user]);

  const handleMessageChange = (id, value) => {
    setMessages(prev => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleApprove = async (_id) => {
    const message = messages[_id] || '';
    const newExpirationDate = new Date();
    newExpirationDate.setFullYear(newExpirationDate.getFullYear() + 1);

    try {
      const response = await fetch(`http://localhost:5000/api/prescriptions/${_id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({
          status: 'active',
          doctorMessage: message,
          expirationDate: newExpirationDate.toISOString(),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setRequests(requests.filter(r => r._id !== _id));
        setMessages(prev => {
            const newMsgs = { ...prev };
            delete newMsgs[_id];
            return newMsgs;
        });
        alert('Recept uspešno odobren!');
      } else {
        alert(data.message || 'Greška pri odobravanju recepta.');
        console.error('Failed to approve prescription:', data);
      }
    } catch (error) {
      console.error('Network or server error:', error);
      alert('Mrežna greška pri odobravanju recepta.');
    }
  };

  const handleReject = async (_id) => {
    const message = messages[_id] || '';

    try {
      const response = await fetch(`http://localhost:5000/api/prescriptions/${_id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({
          status: 'rejected',
          doctorMessage: message,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setRequests(requests.filter(r => r._id !== _id));
        setMessages(prev => {
            const newMsgs = { ...prev };
            delete newMsgs[_id];
            return newMsgs;
        });
        alert('Recept uspešno odbijen!');
      } else {
        alert(data.message || 'Greška pri odbijanju recepta.');
        console.error('Failed to reject prescription:', data);
      }
    } catch (error) {
      console.error('Network or server error:', error);
      alert('Mrežna greška pri odbijanju recepta.');
    }
  };

  return (
    <Container>
      <h2>Prescription Renewal Requests</h2>
      {requests.length === 0 && <p>No prescription renewal requests.</p>}
      {requests.map(req => (
        <RequestCard key={req._id}>
          <p>
            Patient: <b>{req.userId ? req.userId.name : 'N/A'}</b> <br />
            Medication: <b>{req.medication}</b> <br />
            Dosage: {req.dosage} <br />
            Current Status: <b style={{ color: req.status === 'expired' ? 'red' : 'orange' }}>{req.status}</b> <br />
            {req.expirationDate && (
                <span>Expiration Date: {format(new Date(req.expirationDate), 'dd.MM.yyyy.')}</span>
            )}
          </p>
          <Input
            type="text"
            placeholder="Message for the patient"
            value={messages[req._id] || ''}
            onChange={(e) => handleMessageChange(req._id, e.target.value)}
          />
          <Button onClick={() => handleApprove(req._id)}>
            Approve
          </Button>
          <Button onClick={() => handleReject(req._id)}>
            Reject
          </Button>
        </RequestCard>
      ))}
    </Container>
  );
};

export default PrescriptionRequests;