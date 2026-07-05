const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');

// Загрузка переменных окружения
dotenv.config();

// Импорт маршрутов
const scheduleRoutes = require('./routes/schedule.routes');
const bookingRoutes = require('./routes/booking.routes');
const userRoutes = require('./routes/user.routes');

// Создание приложения
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet()); // Безопасность
app.use(cors()); // CORS
app.use(morgan('combined')); // Логирование
app.use(express.json()); // Парсинг JSON

// Базовый маршрут
app.get('/', (req, res) => {
  res.json({
    message: 'API Гончарной мастерской "Глина"',
    version: '1.0.0',
    documentation: 'Доступные endpoints:',
    endpoints: {
      schedule: {
        GET: '/api/schedule - Получить расписание',
        GET_details: '/api/schedule/:id - Детали мастер-класса',
        GET_availability: '/api/schedule/:id/availability - Проверить доступность'
      },
      bookings: {
        GET: '/api/bookings - Мои бронирования',
        GET_details: '/api/bookings/:id - Детали бронирования',
        POST: '/api/bookings - Создать бронирование',
        DELETE: '/api/bookings/:id - Отменить бронирование',
        GET_cancel_info: '/api/bookings/:id/cancel-info - Информация об отмене',
        POST_rating: '/api/ratings - Оценить мастера'
      }
    },
    status: 'работает',
    timestamp: new Date().toISOString()
  });
});

// Маршруты API
app.use('/api/schedule', scheduleRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/users', userRoutes);

// Обработка 404
app.use((req, res) => {
  res.status(404).json({
    error: 'Маршрут не найден',
    path: req.path
  });
});

// Обработка ошибок
app.use((err, req, res, next) => {
  console.error('Ошибка сервера:', err);
  
  res.status(err.status || 500).json({
    error: err.message || 'Внутренняя ошибка сервера',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на порту ${PORT}`);
  console.log(`📡 API доступно по адресу: http://localhost:${PORT}`);
});

module.exports = app;