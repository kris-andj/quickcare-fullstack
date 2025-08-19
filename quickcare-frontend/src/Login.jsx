import React, { useState } from 'react';
import styled from 'styled-components';
import { Link, useNavigate } from 'react-router-dom';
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

const TabButton = styled.button`
  background: ${({ $active }) => ($active ? '#d5006d' : '#fff')};
  color: ${({ $active }) => ($active ? '#fff' : '#d5006d')};
  border: 1px solid #d5006d;
  border-radius: 4px 4px 0 0;
  padding: 8px 16px;
  margin-right: 4px;
  cursor: pointer;
`;

const StyledLink = styled(Link)`
  color: #d5006d;
  text-decoration: underline;
  font-weight: 500;
  transition: color 0.2s;

  &:hover {
    color: #a4004f;
  }
`;

const Login = () => {
  const [tab, setTab] = useState('patient');
  const [email, setEmail] = useState('');
  const [healthCardNumber, setHealthCardNumber] = useState('');
  const [license, setLicense] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleEmailChange = (e) => {
    const enteredEmail = e.target.value;
    setEmail(enteredEmail);
    setIsAdmin(enteredEmail === 'admin@quickcare.com'); 
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    let loginData = { email };
    if (isAdmin) {
      loginData.password = password;
    } else if (tab === 'patient') {
      loginData.password = healthCardNumber;
    } else { // tab === 'doctor'
      loginData.password = license;
    }

    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData),
      });

      const data = await response.json();

      if (response.ok) {
        login(data); 
        setTimeout(() => {
          navigate('/'); 
        }, 100); 
      } else {
        alert(data.message || 'Greška pri prijavi. Pokušajte ponovo.');
        console.error('Login failed:', data.message || data);
      }
    } catch (error) {
      alert('Došlo je do mrežne greške. Proverite da li je server pokrenut.');
      console.error('Network or server error:', error);
    }
    
    setEmail('');
    setHealthCardNumber('');
    setLicense('');
    setPassword('');
  };

  return (
    <Container>
      <div style={{ display: 'flex', marginBottom: '16px' }}>
        <TabButton
          type="button"
          $active={tab === 'patient'}
          onClick={() => {
            setTab('patient');
            setIsAdmin(false);
            setEmail('');
          }}
        >
          Patient
        </TabButton>
        <TabButton
          type="button"
          $active={tab === 'doctor'}
          onClick={() => {
            setTab('doctor');
            setIsAdmin(false);
            setEmail('');
          }}
        >
          Doctor
        </TabButton>
      </div>
      <h2>Login</h2>
      <form onSubmit={handleLogin}>
        <StyledInput
          type="email"
          placeholder="Email"
          value={email}
          onChange={handleEmailChange}
          required
        />
        {isAdmin ? (
          <StyledInput
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
        ) : tab === 'patient' ? (
          <StyledInput
            type="text"
            placeholder="Health card number"
            value={healthCardNumber}
            onChange={(e) => setHealthCardNumber(e.target.value)}
            required
          />
        ) : ( // tab === 'doctor'
          <StyledInput
            type="text"
            placeholder="License"
            value={license}
            onChange={(e) => setLicense(e.target.value)}
            required
          />
        )}
        <Button type="submit">Login</Button>
      </form>
      <p>
        Not registered? <StyledLink to="/register">Register here</StyledLink>
      </p>
    </Container>
  );
};

export default Login;