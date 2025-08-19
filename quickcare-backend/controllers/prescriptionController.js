const Prescription = require('../models/Prescription');
const User = require('../models/User'); 
const { isValid, parseISO } = require('date-fns'); 

// @desc    Get all prescriptions (za admina)
// @route   GET /api/prescriptions
// @access  Admin
const getPrescriptions = async (req, res) => {
  try {
    const prescriptions = await Prescription.find({})
      .populate('userId', 'name email healthCardNumber'); 
    res.status(200).json(prescriptions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Greška servera pri dohvatanju recepata.' });
  }
};

// @desc    Get prescriptions for a specific user (patient)
// @route   GET /api/prescriptions/my
// @access  Private (Patient, Doctor, Admin)
const getMyPrescriptions = async (req, res) => {
  try {
    let prescriptions;
    if (req.user.role === 'patient') {
      prescriptions = await Prescription.find({ userId: req.user.id }).sort({ expirationDate: 1 });
    } else if (req.user.role === 'doctor' && req.user.specialization === 'General Medicine') {
        prescriptions = await Prescription.find({ status: { $in: ['pending', 'rejected', 'active', 'expired'] } })
            .populate('userId', 'name email healthCardNumber')
            .sort({ expirationDate: 1 });
    } else if (req.user.role === 'admin') {
         prescriptions = await Prescription.find({})
            .populate('userId', 'name email healthCardNumber')
            .sort({ expirationDate: 1 });
    } else {
        return res.status(403).json({ message: 'Nije dozvoljeno dohvatanje recepata.' });
    }
    res.status(200).json(prescriptions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Greška servera pri dohvatanju mojih recepata.' });
  }
};

// @desc    Add a new prescription (for doctors, admin might add too)
// @route   POST /api/prescriptions
// @access  Doctor, Admin
const addPrescription = async (req, res) => {
  try {
    const { userId, medication, dosage, status, expirationDate, doctorMessage } = req.body;

    if (!userId || !medication || !dosage || !expirationDate) {
      return res.status(400).json({ message: 'Molimo popunite sva obavezna polja za recept.' });
    }
    const expDate = parseISO(expirationDate);
    if (!isValid(expDate)) {
        return res.status(400).json({ message: 'Datum isteka recepta nije validan.' });
    }

    const prescription = await Prescription.create({
      userId,
      medication,
      dosage,
      status: status || 'active',
      expirationDate: expDate,
      doctorMessage,
    });

    res.status(201).json(prescription);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Greška servera pri dodavanju recepta.' });
  }
};

// @desc    Request prescription renewal (for patient)
// @route   PATCH /api/prescriptions/renew/:id
// @access  Patient
const requestPrescriptionRenewal = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);

    if (!prescription) {
      return res.status(404).json({ message: 'Recept nije pronađen.' });
    }

    
    if (prescription.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Niste ovlašćeni za produženje ovog recepta.' });
    }

    
    if (prescription.status === 'pending' || prescription.status === 'active') {
      return res.status(400).json({ message: 'Zahtev za produženje je već poslat ili je recept aktivan.' });
    }

    
    prescription.status = 'pending';
    prescription.doctorMessage = ''; 
    const updatedPrescription = await prescription.save();
    res.status(200).json(updatedPrescription);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Greška servera pri zahtevu za produženje recepta.' });
  }
};

// @desc    Approve/Reject prescription renewal (for General Medicine doctor)
// @route   PATCH /api/prescriptions/:id
// @access  Doctor (General Medicine only)
const updatePrescriptionStatus = async (req, res) => {
  try {
    const { status, doctorMessage, expirationDate } = req.body;
    const prescription = await Prescription.findById(req.params.id);

    if (!prescription) {
      return res.status(404).json({ message: 'Recept nije pronađen.' });
    }

    
    if (req.user.role === 'doctor' && req.user.specialization !== 'General Medicine' && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Niste ovlašćeni za odobravanje/odbijanje recepata.' });
    }
    if (!['active', 'rejected'].includes(status)) {
        return res.status(400).json({ message: 'Nevažeći status za ažuriranje recepta. Može biti samo active ili rejected.' });
    }
    if (status === 'active' && !expirationDate) {
        return res.status(400).json({ message: 'Datum isteka je obavezan prilikom odobravanja recepta.' });
    }

    prescription.status = status;
    prescription.doctorMessage = doctorMessage || '';

    if (status === 'active' && expirationDate) {
        const expDate = parseISO(expirationDate);
        if (!isValid(expDate) || expDate <= new Date()) {
            return res.status(400).json({ message: 'Novi datum isteka mora biti validan i u budućnosti.' });
        }
        prescription.expirationDate = expDate;
    }

    const updatedPrescription = await prescription.save();
    res.status(200).json(updatedPrescription);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Greška servera pri ažuriranju statusa recepta.' });
  }
};

// @desc    Delete a prescription (for admin)
// @route   DELETE /api/prescriptions/:id
// @access  Admin
const deletePrescription = async (req, res) => {
  try {
    const prescription = await Prescription.findByIdAndDelete(req.params.id);
    if (!prescription) {
      return res.status(404).json({ message: 'Recept nije pronađen.' });
    }
    res.status(200).json({ message: 'Recept uspešno obrisan.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Greška servera pri brisanju recepta.' });
  }
};

module.exports = {
  getPrescriptions,
  getMyPrescriptions,
  addPrescription,
  requestPrescriptionRenewal,
  updatePrescriptionStatus,
  deletePrescription,
};