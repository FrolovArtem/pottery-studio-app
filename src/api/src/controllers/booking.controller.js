const bookingService = require('../services/booking.service');
const { validateBooking, validateRating } = require('../utils/validators');

/**
 * Контроллер для работы с бронированиями
 */
class BookingController {
  /**
   * Получить все бронирования пользователя
   * @param {Object} req - Запрос
   * @param {Object} res - Ответ
   */
  async getUserBookings(req, res, next) {
    try {
      const { status } = req.query;
      const userId = req.user?.id || 'user-1'; // В реальном приложении из токена
      
      // Валидация параметров
      const allowedStatuses = ['active', 'completed', 'cancelled'];
      if (status && !allowedStatuses.includes(status)) {
        return res.status(400).json({
          error: 'Неверный статус',
          details: [`Допустимые значения: ${allowedStatuses.join(', ')}`]
        });
      }

      const bookings = await bookingService.getUserBookings(userId, status);
      res.json(bookings);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Получить детали конкретного бронирования
   * @param {Object} req - Запрос
   * @param {Object} res - Ответ
   */
  async getBookingDetails(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user?.id || 'user-1'; // В реальном приложении из токена
      
      if (!id) {
        return res.status(400).json({
          error: 'ID бронирования обязателен'
        });
      }

      const booking = await bookingService.getBookingDetails(id, userId);
      
      if (!booking) {
        return res.status(404).json({
          error: 'Бронирование не найдено'
        });
      }

      res.json(booking);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Создать новое бронирование
   * @param {Object} req - Запрос
   * @param {Object} res - Ответ
   */
  async createBooking(req, res, next) {
    try {
      // Валидация входных данных
      const { error, value } = validateBooking(req.body);
      if (error) {
        return res.status(400).json({
          error: 'Неверные данные для бронирования',
          details: error.details.map(d => d.message)
        });
      }

      const { masterClassId, rentalOptions, notes } = value;
      const userId = req.user?.id || 'user-1'; // В реальном приложении из токена

      // Проверка доступности мест
      const availability = await bookingService.checkAvailability(masterClassId);
      if (!availability.isAvailable) {
        return res.status(409).json({
          error: 'Нет свободных мест',
          details: ['На выбранный мастер-класс нет свободных мест']
        });
      }

      // Создание бронирования
      const booking = await bookingService.createBooking({
        userId,
        masterClassId,
        rentalOptions,
        notes
      });

      res.status(201).json(booking);
    } catch (error) {
      if (error.message === 'NO_AVAILABLE_SLOTS') {
        return res.status(409).json({
          error: 'Нет свободных мест',
          details: ['Места закончились во время обработки запроса']
        });
      }
      next(error);
    }
  }

  /**
   * Отменить бронирование
   * @param {Object} req - Запрос
   * @param {Object} res - Ответ
   */
  async cancelBooking(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user?.id || 'user-1'; // В реальном приложении из токена
      
      if (!id) {
        return res.status(400).json({
          error: 'ID бронирования обязателен'
        });
      }

      // Проверка возможности отмены
      const cancelInfo = await bookingService.getCancelInfo(id, userId);
      
      if (!cancelInfo.canCancel) {
        return res.status(400).json({
          error: 'Отмена невозможна',
          details: [cancelInfo.message]
        });
      }

      // Отмена бронирования
      const result = await bookingService.cancelBooking(id, userId);
      
      res.json({
        success: true,
        message: 'Бронирование успешно отменено',
        bookingId: id,
        refund: result.refund,
        penalty: result.penalty
      });
    } catch (error) {
      if (error.message === 'BOOKING_NOT_FOUND') {
        return res.status(404).json({
          error: 'Бронирование не найдено'
        });
      }
      if (error.message === 'UNAUTHORIZED') {
        return res.status(403).json({
          error: 'Доступ запрещен',
          details: ['Вы не можете отменить это бронирование']
        });
      }
      next(error);
    }
  }

  /**
   * Получить информацию об отмене
   * @param {Object} req - Запрос
   * @param {Object} res - Ответ
   */
  async getCancelInfo(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user?.id || 'user-1'; // В реальном приложении из токена
      
      if (!id) {
        return res.status(400).json({
          error: 'ID бронирования обязателен'
        });
      }

      const cancelInfo = await bookingService.getCancelInfo(id, userId);
      
      if (!cancelInfo) {
        return res.status(404).json({
          error: 'Бронирование не найдено'
        });
      }

      res.json(cancelInfo);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Отправить оценку мастера
   * @param {Object} req - Запрос
   * @param {Object} res - Ответ
   */
  async submitRating(req, res, next) {
    try {
      // Валидация входных данных
      const { error, value } = validateRating(req.body);
      if (error) {
        return res.status(400).json({
          error: 'Неверные данные для оценки',
          details: error.details.map(d => d.message)
        });
      }

      const { bookingId, masterId, stars, comment } = value;
      const userId = req.user?.id || 'user-1'; // В реальном приложении из токена

      // Проверка возможности оценки
      const canRate = await bookingService.canRateBooking(bookingId, userId);
      if (!canRate) {
        return res.status(400).json({
          error: 'Оценка невозможна',
          details: ['Вы не можете оценить это бронирование']
        });
      }

      // Создание оценки
      const rating = await bookingService.createRating({
        bookingId,
        masterId,
        userId,
        stars,
        comment
      });

      res.status(201).json({
        success: true,
        ratingId: rating.id,
        message: 'Оценка успешно отправлена'
      });
    } catch (error) {
      if (error.message === 'ALREADY_RATED') {
        return res.status(409).json({
          error: 'Оценка уже отправлена',
          details: ['Вы уже оценили это бронирование']
        });
      }
      next(error);
    }
  }
}

module.exports = new BookingController();