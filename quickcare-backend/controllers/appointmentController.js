const Appointment = require('../models/Appointment');
const User = require('../models/User'); 
const { isValid, parseISO } = require('date-fns'); 

// @desc    Get all appointments (za admina)
// @route   GET /api/appointments
// @access  Admin
const getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({})
      .populate('patientId', 'name email healthCardNumber') 
      .populate('doctorId', 'name email specialization license approved'); 
    res.status(200).json(appointments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Greška servera pri dohvatanju pregleda.' });
  }
};

// @desc    Get appointments for a specific user (patient or doctor)
// @route   GET /api/appointments/my
// @access  Private (Patient, Doctor, Admin can see their own or all)
const getMyAppointments = async (req, res) => {
  try {
    let appointments;
    if (req.user.role === 'patient') {
      appointments = await Appointment.find({ patientId: req.user.id })
        .populate('doctorId', 'name email specialization')
        .sort({ date: 1 }); 
    } else if (req.user.role === 'doctor') {
      appointments = await Appointment.find({ doctorId: req.user.id })
        .populate('patientId', 'name email healthCardNumber')
        .sort({ date: 1 });
    } else if (req.user.role === 'admin') {
        appointments = await Appointment.find({})
        .populate('patientId', 'name email healthCardNumber')
        .populate('doctorId', 'name email specialization')
        .sort({ date: 1 });
    }
    res.status(200).json(appointments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Greška servera pri dohvatanju mojih pregleda.' });
  }
};

// @desc    Book a new appointment (for patient)
// @route   POST /api/appointments
// @access  Patient
const bookAppointment = async (req, res) => {
  try {
    const { doctorId, date } = req.body;
    const patientId = req.user.id; 

    if (!doctorId || !date) {
      return res.status(400).json({ message: 'Molimo odaberite doktora i datum/vreme.' });
    }

    const appointmentDate = parseISO(date); 
    if (!isValid(appointmentDate)) {
        return res.status(400).json({ message: 'Datum/vreme pregleda nije validan.' });
    }
    if (appointmentDate < new Date()) {
        return res.status(400).json({ message: 'Ne možete zakazati pregled u prošlosti.' });
    }

    
    const existingAppointment = await Appointment.findOne({
      doctorId,
      date: appointmentDate,
      status: { $in: ['pending', 'confirmed'] }, 
    });

    if (existingAppointment) {
      return res.status(400).json({ message: 'Termin je već zauzet.' });
    }

    const appointment = await Appointment.create({
      doctorId,
      patientId,
      date: appointmentDate,
      status: 'pending', 
    });

    res.status(201).json(appointment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Greška servera pri zakazivanju pregleda.' });
  }
};

// @desc    Update appointment status (confirm/reject/cancel) (for doctor/admin)
// @route   PATCH /api/appointments/:id
// @access  Doctor, Admin (or Patient for cancel their own)
const updateAppointmentStatus = async (req, res) => {
    try {
        const { status, doctorMessage } = req.body;
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({ message: 'Pregled nije pronađen.' });
        }

       
        if (req.user.role === 'doctor' && appointment.doctorId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Niste autorizovani da menjate status ovog pregleda.' });
        }
        if (req.user.role === 'patient' && appointment.patientId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Niste autorizovani da menjate status ovog pregleda.' });
        }
        if (req.user.role === 'patient' && status !== 'canceled') {
            return res.status(403).json({ message: 'Kao pacijent možete samo da otkažete svoj pregled.' });
        }
        if (!['pending', 'confirmed', 'rejected', 'canceled'].includes(status)) {
            return res.status(400).json({ message: 'Nevažeći status pregleda.' });
        }

        
        appointment.status = status;
        if (doctorMessage && req.user.role === 'doctor') { 
            appointment.doctorMessage = doctorMessage;
        }

        const updatedAppointment = await appointment.save();
        res.status(200).json(updatedAppointment);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Greška servera pri ažuriranju statusa pregleda.' });
    }
};


// @desc    Delete an appointment (for admin)
// @route   DELETE /api/appointments/:id
// @access  Admin
const deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Pregled nije pronađen.' });
    }
    res.status(200).json({ message: 'Pregled uspešno obrisan.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Greška servera pri brisanju pregleda.' });
  }
};

module.exports = {
  getAppointments,
  getMyAppointments,
  bookAppointment,
  updateAppointmentStatus,
  deleteAppointment,
};