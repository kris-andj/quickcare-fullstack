
import React, { createContext, useState, useEffect, useContext } from 'react';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true); 

  useEffect(() => {
    const loadUserFromStorage = () => { 
      try {
        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
          const parsedUser = JSON.parse(storedUserData);
          setUser(parsedUser);
        }
      } catch (e) {
        console.error("Greška pri parsiranju korisničkih podataka iz localStorage (useEffect):", e);
        localStorage.removeItem('userData');
        localStorage.removeItem('userToken');
        setUser(null);
      } finally {
        setIsLoading(false); 
      }
    };

    loadUserFromStorage(); 
  }, []); 

  const loginUser = (userDataWithToken) => {
    localStorage.setItem('userToken', userDataWithToken.token);
    const userWithoutToken = { ...userDataWithToken };
    delete userWithoutToken.token;
    localStorage.setItem('userData', JSON.stringify(userWithoutToken));
    setUser(userWithoutToken); 
  };

  const logoutUser = (navigateFunc) => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    setUser(null);
    if (navigateFunc) {
      navigateFunc('/login');
    }
  };

  const authContextValue = {
    user,
    login: loginUser,
    logout: logoutUser,
    isLoading 
  };

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};