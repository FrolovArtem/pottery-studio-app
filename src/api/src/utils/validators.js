const Joi = require('joi');

/**
 * Валидаторы для API
 */

// Валидация параметров запроса расписания
const scheduleQuerySchema = Joi.object({
  date: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .message('Дата должна быть в формате YYYY-MM-DD')
    .optional(),
  program: Joi.string()
    .valid('beginner', 'wheel', 'advanced', 'kids')
    .optional(),
  master: Joi.string()
    .pattern(/^master-\d+$/)
    .message('ID мастера должен быть в формате master-{number}')
    .optional()
});

// Валидация данных для бронирования
const bookingSchema = Joi.object({
  masterClassId: Joi.string()
    .pattern(/^mc-\d+$/)
    .message('ID мастер-класса должен быть в формате mc-{number}')
    .required(),
  userId: Joi.string()
    .pattern(/^user-\d+$/)
    .message('ID пользователя должен быть в формате user-{number}')
    .required(),
  rentalOptions: Joi.array()
    .items(
      Joi.object({
        id: Joi.string().required(),
        quantity: Joi.number().integer().min(0).max(10).required(),
        price: Joi.number().min(0).required()
      })
    )
    .optional()
    .default([]),
  notes: Joi.string().max(500).optional()
});

// Валидация данных для оценки
const ratingSchema = Joi.object({
  bookingId: Joi.string().required(),
  masterId: Joi.string().required(),
  stars: Joi.number().min(1).max(5).required(),
  comment: Joi.string().max(1000).optional()
});

// Валидация данных пользователя при регистрации
const userRegistrationSchema = Joi.object({
  email: Joi.string().email().required(),
  phone: Joi.string()
    .pattern(/^\+7\d{10}$/)
    .message('Телефон должен быть в формате +7XXXXXXXXXX')
    .required(),
  name: Joi.string().min(2).max(100).required(),
  password: Joi.string().min(6).required()
});

// Валидация данных пользователя при входе
const userLoginSchema = Joi.object({
  email: Joi.string().email().optional(),
  phone: Joi.string().optional(),
  password: Joi.string().required()
}).or('email', 'phone'); // Хотя бы одно из полей должно быть заполнено

/**
 * Функции валидации
 */
const validateScheduleQuery = (data) => {
  return scheduleQuerySchema.validate(data, { abortEarly: false });
};

const validateBooking = (data) => {
  return bookingSchema.validate(data, { abortEarly: false });
};

const validateRating = (data) => {
  return ratingSchema.validate(data, { abortEarly: false });
};

const validateUserRegistration = (data) => {
  return userRegistrationSchema.validate(data, { abortEarly: false });
};

const validateUserLogin = (data) => {
  return userLoginSchema.validate(data, { abortEarly: false });
};

module.exports = {
  scheduleQuerySchema,
  bookingSchema,
  ratingSchema,
  userRegistrationSchema,
  userLoginSchema,
  validateScheduleQuery,
  validateBooking,
  validateRating,
  validateUserRegistration,
  validateUserLogin
};