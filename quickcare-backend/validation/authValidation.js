
const Joi = require('joi');

const registerSchema = Joi.object({
  name: Joi.string().min(3).max(100).required().messages({
    'string.base': 'Ime mora biti tekst.',
    'string.empty': 'Ime je obavezno.',
    'string.min': 'Ime mora imati najmanje {#limit} karaktera.',
    'string.max': 'Ime može imati najviše {#limit} karaktera.',
    'any.required': 'Ime je obavezno.',
  }),
  email: Joi.string().email().required().messages({
    'string.base': 'Email mora biti tekst.',
    'string.empty': 'Email je obavezan.',
    'string.email': 'Email mora biti validna email adresa.',
    'any.required': 'Email je obavezan.',
  }),
  role: Joi.string()
    .valid('patient', 'doctor', 'admin') 
    .required()
    .messages({
      'string.base': 'Uloga mora biti tekst.',
      'string.empty': 'Uloga je obavezna.',
      'any.only': 'Uloga mora biti jedna od: patient, doctor, admin.',
      'any.required': 'Uloga je obavezna.',
    }),

  healthCardNumber: Joi.string()
    .pattern(/^[0-9]{10}$/) 
    .messages({
      'string.base': 'Broj zdravstvene knjižice mora biti tekst.',
      'string.empty': 'Broj zdravstvene knjižice je obavezan za pacijente.',
      'string.pattern.base':
        'Broj zdravstvene knjižice mora imati tačno 10 cifara.',
    })
    .when('role', {
      is: 'patient',
      then: Joi.required(),
      otherwise: Joi.forbidden(), 
    }),

  specialization: Joi.string()
    .min(3)
    .max(100)
    .messages({
      'string.base': 'Specijalizacija mora biti tekst.',
      'string.empty': 'Specijalizacija je obavezna za doktore.',
    })
    .when('role', {
      is: 'doctor',
      then: Joi.required(),
      otherwise: Joi.forbidden(),
    }),

  license: Joi.string()
    .pattern(/^[0-9]{5,8}$/) 
    .messages({
      'string.base': 'Licenca mora biti tekst.',
      'string.empty': 'Licenca je obavezna za doktore.',
      'string.pattern.base': 'Licenca mora imati između 5 i 8 cifara.',
    })
    .when('role', {
      is: 'doctor',
      then: Joi.required(),
      otherwise: Joi.forbidden(),
    }),

  approved: Joi.boolean()
    .forbidden()
    .messages({
      'any.forbidden':
        'Status odobrenja (approved) ne sme biti poslat prilikom registracije.',
    }),
  image: Joi.string().uri().optional().allow('').messages({
    'string.uri': 'URL slike nije validan.',
  }),

  
  password: Joi.string().required().messages({
    'string.base': 'Lozinka mora biti tekst.',
    'string.empty': 'Lozinka je obavezna.',
  })
  .when('role', {
    is: 'patient',
    then: Joi.string().valid(Joi.ref('healthCardNumber')).required().messages({ 
        'any.only': 'Lozinka mora biti jednaka broju zdravstvene knjižice.',
    }),
  })
  .when('role', {
    is: 'doctor',
    then: Joi.string().valid(Joi.ref('license')).required().messages({ 
        'any.only': 'Lozinka mora biti jednaka broju licence.',
    }),
  })
  .when('role', {
    is: 'admin',
    then: Joi.string().min(6).required(), 
  }),
});


const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.base': 'Email mora biti tekst.',
    'string.empty': 'Email je obavezan.',
    'string.email': 'Email mora biti validna email adresa.',
    'any.required': 'Email je obavezan.',
  }),
  password: Joi.string().required().messages({
    'string.base': 'Lozinka mora biti tekst.',
    'string.empty': 'Lozinka je obavezna.',
    'any.required': 'Lozinka je obavezna.',
  }),
});

module.exports = { registerSchema, loginSchema };