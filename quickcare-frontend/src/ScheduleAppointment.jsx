import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import DatePicker, { registerLocale } from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css'; 
import { format, isBefore, isSameDay, setHours, setMinutes, getHours, getMinutes } from 'date-fns';
import sr from 'date-fns/locale/sr';
import { useAuth } from './context/AuthContext'; 

registerLocale('sr', sr);

const Container = styled.div`
  max-width: 600px;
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

const SuccessCard = styled.div`
  background: #e6ffe6;
  color: #1a7f1a;
  border: 1px solid #1a7f1a;
  border-radius: 8px;
  padding: 16px 20px;
  margin-bottom: 20px;
  font-weight: 500;
  position: relative;
`;

const CloseBtn = styled.button`
  position: absolute;
  top: 8px;
  right: 12px;
  background: transparent;
  color: #1a7f1a;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
`;

const ErrorMsg = styled.div`
  color: #d5006d;
  background: #ffeef8;
  border: 1px solid #d5006d;
  border-radius: 8px;
  padding: 8px 12px;
  margin-bottom: 12px;
  font-weight: 500;
`;

const StyledSelect = styled.select`
  width: 100%;
  padding: 10px;
  margin-bottom: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-sizing: border-box;
`;

const StyledDatePicker = styled(DatePicker)`
  width: calc(100% - 20px);
  padding: 10px;
  margin-bottom: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
`;


const ScheduleAppointment = () => { 
  const { user } = useAuth(); 

  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successInfo, setSuccessInfo] = useState({});
  const [error, setError] = useState('');

  const getAuthHeader = () => {
    const token = localStorage.getItem('userToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        
        const resDoctors = await fetch('http://localhost:5000/api/users/doctors-public');
        const dataDoctors = await resDoctors.json();
        if (resDoctors.ok) {
            setDoctors(dataDoctors);
        } else {
            console.error("Failed to fetch doctors:", dataDoctors.message || dataDoctors);
            setError("Nije moguće dohvatiti lekare. Proverite server.");
        }
       
        
        const resAppointments = await fetch('http://localhost:5000/api/appointments/my', {
          headers: getAuthHeader(),
        });
        const dataAppointments = await resAppointments.json();
        if (resAppointments.ok) {
            setAppointments(dataAppointments);
        } else {
            console.error("Failed to fetch appointments:", dataAppointments.message || dataAppointments);
            setError("Nije moguće dohvatiti preglede. Proverite prijavu.");
        }

        
        const resClinics = await fetch('http://localhost:5000/api/clinics');
        const dataClinics = await resClinics.json();
        if (resClinics.ok) {
            setClinics(dataClinics);
        } else {
            console.error("Failed to fetch clinics:", dataClinics.message || dataClinics);
            setError("Nije moguće dohvatiti klinike. Proverite server.");
        }

      } catch (error) {
        console.error("Greška pri dohvatanju inicijalnih podataka za zakazivanje:", error);
        setError("Mrežna greška. Proverite da li je server pokrenut.");
      }
    };
    
    if (user && user.role === 'patient') {
        fetchData();
    }
  }, [user]);

  const isTimeBusy = (date) => {
    if (!selectedDoctor) return false;
    const doctorAppointments = appointments.filter(a =>
        a.doctorId?._id === selectedDoctor &&
        isSameDay(new Date(a.date), date) &&
        (a.status === 'pending' || a.status === 'confirmed')
    );
    
    return doctorAppointments.some(a => {
        const appointmentTime = new Date(a.date);
        return getHours(appointmentTime) === getHours(date) && getMinutes(appointmentTime) === getMinutes(date);
    });
  };

  const filterTime = (date) => {
    const hour = getHours(date);
    return hour >= 15 && hour <= 20 && (hour !== 20 || getMinutes(date) === 0 || getMinutes(date) === 30);
  };

  const filterDate = (date) => {
    const today = new Date();
    today.setHours(0,0,0,0);
    return isBefore(today, date);
  };

  const handleSchedule = async () => {
    setError('');
    if (!selectedDoctor || !selectedDate) {
      setError('Molimo odaberite lekara i datum/vreme.');
      return;
    }
    if (isTimeBusy(selectedDate)) {
      setError('Izabrani termin je već zauzet!');
      return;
    }
    
    const patientId = user._id;

    const newAppointment = {
      doctorId: selectedDoctor,
      patientId: patientId,
      date: selectedDate.toISOString(),
      status: 'pending',
    };

    try {
      const response = await fetch("http://localhost:5000/api/appointments", {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(newAppointment),
      });

      const data = await response.json();

      if (response.ok) {
        setAppointments([...appointments, data]);
        setSelectedDoctor('');
        setSelectedDate(null);

        const clinic = clinics[0];
        setSuccessInfo({
          date: new Date(data.date),
          clinic: clinic ? clinic.name : 'Unknown Clinic',
          address: clinic ? clinic.address : 'Unknown Address',
        });
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 6000);
      } else {
        setError(data.message || 'Greška pri zakazivanju pregleda.');
        console.error('Failed to schedule appointment:', data);
      }
    } catch (error) {
      console.error('Network or server error:', error);
      setError('Mrežna greška pri zakazivanju pregleda. Proverite da li je server pokrenut.');
    }
  };

  return (
    <Container>
      {showSuccess && (
        <SuccessCard>
          <CloseBtn onClick={() => setShowSuccess(false)}>&times;</CloseBtn>
          <div>
            <b>Appointment successfully scheduled!</b>
          </div>
          <div>
            You have scheduled an appointment for: <b>
              {successInfo.date ? format(successInfo.date, 'dd.MM.yyyy. HH:mm') : ''}
            </b>
          </div>
          <div>
            Clinic: <b>{successInfo.clinic}</b> <br />
            Address: <b>{successInfo.address}</b>
          </div>
          <div style={{ marginTop: 8 }}>
            You will soon receive further information and confirmation by email.
          </div>
        </SuccessCard>
      )}

      <h2>Book an Appointment</h2>
      {error && <ErrorMsg>{error}</ErrorMsg>}
      <div>
        <label htmlFor="doctor">Select doctor:</label>
        <StyledSelect
          id="doctor"
          value={selectedDoctor}
          onChange={(e) => setSelectedDoctor(e.target.value)}
          required
        >
          <option value="">Select doctor</option>
          {doctors.map((doctor) => (
            <option key={doctor._id} value={doctor._id}>
              {doctor.name} - {doctor.specialization}
            </option>
          ))}
        </StyledSelect>
      </div>
      <div>
        <label htmlFor="date">Select date and time:</label>
        <StyledDatePicker
          id="date"
          selected={selectedDate}
          onChange={date => setSelectedDate(date)}
          showTimeSelect
          timeFormat="HH:mm"
          timeIntervals={30}
          timeCaption="Time"
          dateFormat="dd.MM.yyyy. HH:mm"
          minDate={new Date(Date.now() + 24 * 60 * 60 * 1000)}
          filterDate={filterDate}
          filterTime={filterTime}
          locale="sr"
          placeholderText="Select date and time"
          excludeTimes={
            appointments
              .filter(a =>
                a.doctorId?._id === selectedDoctor &&
                isSameDay(new Date(a.date), selectedDate || new Date()) &&
                (a.status === 'pending' || a.status === 'confirmed')
              )
              .map(a => setHours(setMinutes(new Date(a.date), getMinutes(new Date(a.date))), getHours(new Date(a.date))))
          }
          dayClassName={date =>
            !filterDate(date)
              ? 'react-datepicker__day--disabled'
              : ''
          }
          timeClassName={time =>
            isTimeBusy(time)
              ? 'react-datepicker__time--disabled'
              : ''
          }
        />
      </div>
      <Button onClick={handleSchedule}>Book appointment</Button>
    </Container>
  );
};

export default ScheduleAppointment;