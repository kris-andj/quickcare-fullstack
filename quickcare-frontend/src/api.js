

const API_URL = 'http://localhost:5000/api'; 


const getAuthHeader = () => {
  const token = localStorage.getItem('userToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
};


export const fetchUsers = async () => {
  try {
    
    const response = await fetch(`${API_URL}/users`, {
      headers: getAuthHeader(), 
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Greška pri dohvatanju korisnika.');
    }
    return await response.json();
  } catch (error) {
    console.error("Greška prilikom dobijanja korisnika:", error);
    throw error; 
  }
};


export const fetchPrescriptions = async () => { 
  try {
    const response = await fetch(`${API_URL}/prescriptions/my`, {
      headers: getAuthHeader(), 
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Greška pri dohvatanju recepata.');
    }
    return await response.json();
  } catch (error) {
    console.error("Greška prilikom dobijanja recepata:", error);
    throw error;
  }
};


export const fetchAppointments = async () => { 
  try {
    const response = await fetch(`${API_URL}/appointments/my`, {
      headers: getAuthHeader(), 
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Greška pri dohvatanju pregleda.');
    }
    return await response.json();
  } catch (error) {
    console.error("Greška prilikom dobijanja pregleda:", error);
    throw error;
  }
};

export const addAppointment = async (appointment) => {
  try {
    
    const response = await fetch(`${API_URL}/appointments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(), 
      },
      body: JSON.stringify(appointment),
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Greška pri dodavanju pregleda.');
    }
    return await response.json();
  } catch (error) {
    console.error("Greška prilikom dodavanja pregleda:", error);
    throw error;
  }
};


export const addPrescription = async (prescription) => {
  try {
    
    const response = await fetch(`${API_URL}/prescriptions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(), 
      },
      body: JSON.stringify(prescription),
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Greška pri dodavanju recepta.');
    }
    return await response.json();
  } catch (error) {
    console.error("Greška prilikom dodavanja recepta:", error);
    throw error;
  }
};