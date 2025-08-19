import React, { useState } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

const Container = styled.div`
  max-width: 400px;
  margin: 0 auto;
  padding: 20px;
  border: 1px solid #d5006d;
  border-radius: 8px;
  background-color: #f8f0f6;
`;

const Button = styled.button`
  background-color: #d5006d;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 10px 20px;
  cursor: pointer;
  transition: background-color 0.3s;
  width: 100%;
  margin-top: 15px;
  &:hover {
    background-color: #a4004f;
  }
`;

const StyledInput = styled.input`
  width: calc(100% - 20px);
  padding: 10px;
  margin-bottom: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
`;

const RoleSelectionDiv = styled.div`
  margin-bottom: 10px;
  label {
    margin-right: 15px;
    input {
      margin-right: 5px;
    }
  }
`;

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [healthCardNumber, setHealthCardNumber] = useState('');
  const [role, setRole] = useState('patient');
  const [license, setLicense] = useState('');
  const [specialization, setSpecialization] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleRegister = async (e) => {
    e.preventDefault();

    let newUser = {
      name,
      email,
      role,
    };

    if (role === 'patient') {
      newUser.healthCardNumber = healthCardNumber;
      newUser.password = healthCardNumber;
    } else if (role === 'doctor') {
      newUser.license = license;
      newUser.specialization = specialization;
      newUser.password = license;
    }

    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Registracija uspešna!');
        if (data.token) {
          login(data);
          setTimeout(() => {
            navigate('/');
          }, 100); 
        } else {
          setTimeout(() => { 
            navigate('/login');
          }, 100);
        }
      } else {
        alert(data.message || 'Greška pri registraciji. Pokušajte ponovo.');
        console.error('Registration failed:', data.message || data);
      }
    } catch (error) {
      alert('Došlo je do mrežne greške. Proverite da li je server pokrenut.');
      console.error('Network or server error:', error);
    }
    
    setName('');
    setEmail('');
    setHealthCardNumber('');
    setRole('patient');
    setLicense('');
    setSpecialization('');
  };

  return (
    <Container>
      <h2>Register</h2>
      <form onSubmit={handleRegister}>
        <StyledInput
          type="text"
          placeholder="Full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <StyledInput
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        
        <RoleSelectionDiv>
          <label>
            <input
              type="radio"
              value="patient"
              checked={role === 'patient'}
              onChange={() => setRole('patient')}
            />
            Patient
          </label>
          <label>
            <input
              type="radio"
              value="doctor"
              checked={role === 'doctor'}
              onChange={() => setRole('doctor')}
            />
            Doctor
          </label>
        </RoleSelectionDiv>

        {role === 'patient' && (
          <StyledInput
            type="text"
            placeholder="Health card number (10 cifara)"
            value={healthCardNumber}
            onChange={(e) => setHealthCardNumber(e.target.value)}
            required
          />
        )}
        {role === 'doctor' && (
          <>
            <StyledInput
              type="text"
              placeholder="License (5-8 numeričkih cifara)"
              value={license}
              onChange={(e) => setLicense(e.target.value)}
              required
            />
            <StyledInput
              type="text"
              placeholder="Specialization"
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              required
            />
          </>
        )}
        <Button type="submit">Register</Button>
      </form>
    </Container>
  );
};

export default Register;