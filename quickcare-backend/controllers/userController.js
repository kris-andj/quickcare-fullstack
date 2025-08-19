
const User = require('../models/User');

// @desc    Get all users (pacijenti, doktori, admini)
// @route   GET /api/users
// @access  Admin only
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password'); 
    res.status(200).json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Greška servera pri dohvatanju korisnika.' });
  }
};

// @desc    Get a single user by ID
// @route   GET /api/users/:id
// @access  Admin only (or authenticated user if it's their own profile)
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'Korisnik nije pronađen.' });
    }
    res.status(200).json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Greška servera pri dohvatanju korisnika.' });
  }
};

// @desc    Update a user (e.g., approve doctor)
// @route   PATCH /api/users/:id
// @access  Admin only (or user for own profile, restricted fields)
const updateUser = async (req, res) => {
  try {
    const { approved } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'Korisnik nije pronađen.' });
    }

    
    if (user.role === 'doctor' && req.user.role === 'admin' && typeof approved === 'boolean') {
      user.approved = approved;
    } else if (user.role === 'doctor' && req.user.role === 'admin' && typeof approved !== 'boolean') {
       return res.status(400).json({ message: 'Polje "approved" mora biti boolean.' });
    } else if (user.role === 'doctor' && req.user.role !== 'admin') {
       return res.status(403).json({ message: 'Nije dozvoljeno menjati status odobrenja.' });
    }
    
    const updatedUser = await user.save();
    res.status(200).json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      healthCardNumber: updatedUser.healthCardNumber,
      specialization: updatedUser.specialization,
      license: updatedUser.license,
      approved: updatedUser.approved,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Greška servera pri ažuriranju korisnika.' });
  }
};

// @desc    Delete a user
// @route   DELETE /api/users/:id
// @access  Admin only
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Korisnik nije pronađen.' });
    }
    res.status(200).json({ message: 'Korisnik uspešno obrisan.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Greška servera pri brisanju korisnika.' });
  }
};


// @desc    Get current user profile
// @route   GET /api/users/profile
// @access  Private (authenticated user)
const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (user) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                healthCardNumber: user.healthCardNumber,
                specialization: user.specialization,
                license: user.license,
                approved: user.approved,
            });
        } else {
            res.status(404).json({ message: 'Korisnik nije pronađen.' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Greška servera pri dohvatanju profila.' });
    }
};

// @desc    Get all approved doctors for public display
// @route   GET /api/users/doctors-public
// @access  Public
const getApprovedDoctors = async (req, res) => {
  try {
    const doctors = await User.find({ role: 'doctor', approved: true }).select(
      '-password -healthCardNumber -email -approved -__v -createdAt -updatedAt' 
    );
    res.status(200).json(doctors);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Greška servera pri dohvatanju javne liste doktora.' });
  }
};

module.exports = {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserProfile,
  getApprovedDoctors, 
};