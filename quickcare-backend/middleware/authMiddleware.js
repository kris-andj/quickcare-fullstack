
const jwt = require('jsonwebtoken');
const User = require('../models/User');


const protect = async (req, res, next) => {
  let token;

  
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = await User.findById(decoded.id).select('-password');
      req.role = decoded.role;

      next(); 
    } catch (error) {
      console.error("TOKEN INVALIDAN ILI ISTEKAO:", error.message);
      return res.status(401).json({ message: 'Nije autorizovano, token neispravan ili istekao.' });
    }
  } else {
    console.warn("Pokušaj pristupa zaštićenoj ruti bez tokena. Protektovana ruta.");
    return res.status(401).json({ message: 'Nije autorizovano, tokena nema.' });
  }
};
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
        console.error("AUTORIZACIJA PADA: req.user nije definisan.");
        return res.status(401).json({ message: 'Nije autorizovano, korisnik nije pronađen za proveru uloge.' });
    }
    if (!roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ message: `Korisnik sa ulogom ${req.user.role} nema pristup ovoj ruti.` });
    }
    next();
  };
};

module.exports = { protect, authorizeRoles };