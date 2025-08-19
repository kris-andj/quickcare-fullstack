
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { registerSchema, loginSchema } = require('../validation/authValidation');


const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: '5h', 
  });
};

// @desc    Registracija novog korisnika
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
   
    const { error } = registerSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const { name, email, role, healthCardNumber, specialization, license, password } = req.body;

    
    let userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'Korisnik sa ovim emailom već postoji.' });
    }

    let hashedPassword;
    let newUserFields = { name, email, role };

    switch (role) {
      case 'patient':
        userExists = await User.findOne({ healthCardNumber });
        if (userExists) {
          return res.status(400).json({ message: 'Pacijent sa ovim brojem zdravstvene knjižice već postoji.' });
        }
        hashedPassword = await bcrypt.hash(healthCardNumber, 10);
        newUserFields.healthCardNumber = healthCardNumber;
        break;
      case 'doctor':
        userExists = await User.findOne({ license });
        if (userExists) {
          return res.status(400).json({ message: 'Doktor sa ovom licencom već postoji.' });
        }
        hashedPassword = await bcrypt.hash(license, 10);
        newUserFields.specialization = specialization;
        newUserFields.license = license;
        newUserFields.approved = false; 
        break;
      case 'admin':
        hashedPassword = await bcrypt.hash(password, 10);
        break;
      default:
        return res.status(400).json({ message: 'Nevažeća uloga korisnika.' });
    }

    newUserFields.password = hashedPassword;

    const user = await User.create(newUserFields);

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        healthCardNumber: user.healthCardNumber, 
        specialization: user.specialization, 
        license: user.license, 
        approved: user.approved, 
        token: generateToken(user._id, user.role),
      });
    } else {
      res.status(400).json({ message: 'Nije moguće registrovati korisnika.' });
    }
  } catch (error) {
    console.error(error); 
    
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Duplikat unosa: Korisnik sa ovim emailom, brojem knjižice ili licencom već postoji.' });
    }
    res.status(500).json({ message: 'Greška servera pri registraciji.' });
  }
};

// @desc    Prijava korisnika i dobijanje tokena
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    
    const { error } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const { email, password } = req.body; 

    
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: 'Netačan email ili lozinka.' });
    }

    let isMatch = false;

    switch (user.role) {
      case 'patient':
        isMatch = await bcrypt.compare(password, user.password); 
        break;
      case 'doctor':
        isMatch = await bcrypt.compare(password, user.password); 
        if (!user.approved) {
          return res.status(401).json({ message: 'Vaš nalog nije još odobren od strane administratora.' });
        }
        break;
      case 'admin':
        isMatch = await bcrypt.compare(password, user.password); 
        break;
      default:
        
        return res.status(400).json({ message: 'Nevažeća uloga korisnika u bazi.' });
    }

    if (user && isMatch) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        healthCardNumber: user.healthCardNumber,
        specialization: user.specialization,
        license: user.license,
        approved: user.approved,
        token: generateToken(user._id, user.role),
      });
    } else {
      res.status(400).json({ message: 'Netačan email ili lozinka.' });
    }
  } catch (error) {
    console.error(error); 
    res.status(500).json({ message: 'Greška servera pri prijavi.' });
  }
};

module.exports = {
  registerUser,
  loginUser,
};