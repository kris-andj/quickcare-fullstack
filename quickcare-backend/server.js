// server.js

// 1. Učitavamo .env promenljive
require('dotenv').config();

// 2. Importujemo Express i 'path' modul Node.js-a
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

// Importujemo kontrolere i rute
const { getApprovedDoctors } = require('./controllers/userController');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const clinicRoutes = require('./routes/clinicRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const prescriptionRoutes = require('./routes/prescriptionRoutes');

// 3. Inicijalizujemo Express aplikaciju
const app = express();

// 4. Middleware
app.use(express.json());
app.use(cors());

// =========================================================================
// KLJUČNA IZMENA: SERVIRANJE STATIČNIH FAJLOVA POD VIRTUALNOM PUTANJOM '/public'
// =========================================================================
const publicDirPath = path.join(__dirname, '..', 'public'); // putanja do 'public' foldera
console.log(`Express is configured to serve static files from: ${publicDirPath} under /public URL prefix.`);

app.use('/public', express.static(publicDirPath)); // <<-- DODAT '/public' KAO VIRTUALNA PUTANJA!


// 5. Povezivanje sa MongoDB bazom
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected...');
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
};

connectDB();

// 6. Definicija osnovne rute (za test)
app.get('/', (req, res) => {
  res.send('API is running...');
});

// JAVNA RUTA ZA DOKTORE DEFINISANA NA NAJVIŠEM NIVOU!
app.get('/api/users/doctors-public', getApprovedDoctors);

// 7. Definisanje ostalih ruta za različite entitete
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/clinics', clinicRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/prescriptions', prescriptionRoutes);

// 8. Pokretanje servera
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});