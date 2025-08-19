
const Clinic = require('../models/Clinic');

// @desc    Get all clinics
// @route   GET /api/clinics
// @access  Public (or could be restricted to authenticated users)
const getClinics = async (req, res) => {
  try {
    const clinics = await Clinic.find({});
    res.status(200).json(clinics);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Greška servera pri dohvatanju klinika.' });
  }
};

// @desc    Add a new clinic
// @route   POST /api/clinics
// @access  Admin only
const addClinic = async (req, res) => {
  try {
    const { name, address } = req.body;
    if (!name || !address) {
      return res.status(400).json({ message: 'Molimo unesite ime i adresu klinike.' });
    }

    const clinicExists = await Clinic.findOne({ name });
    if (clinicExists) {
        return res.status(400).json({ message: 'Klinika sa ovim imenom već postoji.' });
    }

    const clinic = await Clinic.create({ name, address });
    res.status(201).json(clinic);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Greška servera pri dodavanju klinike.' });
  }
};

// @desc    Update a clinic
// @route   PUT /api/clinics/:id
// @access  Admin only
const updateClinic = async (req, res) => {
    try {
        const { name, address } = req.body;
        const clinic = await Clinic.findById(req.params.id);

        if (!clinic) {
            return res.status(404).json({ message: 'Klinika nije pronađena.' });
        }

        clinic.name = name || clinic.name;
        clinic.address = address || clinic.address;

        const updatedClinic = await clinic.save();
        res.status(200).json(updatedClinic);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Greška servera pri ažuriranju klinike.' });
    }
};

// @desc    Delete a clinic
// @route   DELETE /api/clinics/:id
// @access  Admin only
const deleteClinic = async (req, res) => {
  try {
    const clinic = await Clinic.findByIdAndDelete(req.params.id);
    if (!clinic) {
      return res.status(404).json({ message: 'Klinika nije pronađena.' });
    }
    res.status(200).json({ message: 'Klinika uspešno obrisana.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Greška servera pri brisanju klinike.' });
  }
};

module.exports = {
  getClinics,
  addClinic,
  updateClinic,
  deleteClinic,
};