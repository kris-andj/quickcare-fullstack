import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import healthcare from './assets/healthcare.png';
import { useAuth } from './context/AuthContext'; 

const Nav = styled.nav`
  background-color: #d5006d;
  padding: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const NavLink = styled(Link)`
  color: white;
  text-decoration: none;
  margin: 0 15px;
  font-size: 1.2rem;

  &:hover {
    text-decoration: underline;
  }
`;

const LogoImg = styled.img`
  width: 40px;
  height: 40px;
  margin-right: 10px;
  vertical-align: middle;
`;

const AppName = styled.span`
  color: white;
  font-size: 1.5rem;
  font-weight: bold;
  vertical-align: middle;
`;


const Navbar = () => { 
  const { user, logout } = useAuth(); 
  const navigate = useNavigate(); 

  const handleLogoutClick = () => {
    logout(navigate); 
  };

  return (
    <Nav>
      
      <div>
        <NavLink to="/" style={{ display: 'flex', alignItems: 'center' }}>
          <LogoImg src={healthcare} alt="QuickCare Logo" />
          <AppName>QuickCare</AppName>
        </NavLink>
        <NavLink to="/about">About Us</NavLink> 

        
        {user ? ( 
          <>
            {user.role === 'patient' && (
              <>
                <NavLink to="/schedule">Book Appointment</NavLink>
                <NavLink to="/my-appointments">My Appointments</NavLink>
                <NavLink to="/prescriptions">Prescriptions</NavLink>
              </>
            )}
            {user.role === 'doctor' && (
              <>
                <NavLink to="/doctor-appointments">My Appointments (Doctor)</NavLink>
                {user.specialization === 'General Medicine' && (
                  <NavLink to="/requests">Prescription Requests</NavLink>
                )}
              </>
            )}
            {user.role === 'admin' && (
              <NavLink to="/admin">Admin Panel</NavLink>
            )}
          </>
        ) : (
          null 
        )}
      </div>

      
      <div>
        {user ? ( 
          <>
            
            <NavLink 
              to="/profile" 
              title={`Profil: ${user.name} (${user.role})`} 
              style={{ marginRight: '10px', fontSize: '1.5rem', lineHeight: '1' }}
            >
              👤 
            </NavLink>
            <button
              onClick={handleLogoutClick} 
              style={{
                background: '#fff',
                color: '#d5006d',
                border: 'none',
                borderRadius: '4px',
                padding: '6px 12px',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              Logout
            </button>
          </>
        ) : ( 
          <NavLink 
            to="/login" 
            title="Login" 
            style={{ fontSize: '1.5rem', lineHeight: '1' }}
          >
            👤 
          </NavLink>
        )}
      </div>
    </Nav>
  );
};

export default Navbar;