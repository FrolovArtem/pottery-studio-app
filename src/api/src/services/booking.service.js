const dayjs = require('dayjs');
const { mockBookings, mockMasterClasses } = require('../utils/mockData');

/**
 * Сервис для работы с бронированиями
 */
class BookingService {
  constructor() {
    // Для разработки используем mock данные
    this.useMockData = process.env.NODE_ENV !== 'production';
  }

  /**
   * Получить все бронирования пользователя
   * @param {string} userId - ID пользователя
   * @param {string} status - Фильтр по статусу
   * @returns {Promise<Array>} Список бронирований
   */
  async getUserBookings(userId, status) {
    try {
      let bookings;
      
      if (this.useMockData) {
        // Используем mock данные для разработки
        bookings = this._getMockUserBookings(userId, status);
      } else {
        // Интеграция с внешним API
        // В реальном приложении здесь будет вызов к существующему бэкенду
        bookings = [];
      }

      // Обогащаем бронирования данными о мастер-классах
      const enrichedBookings = bookings.map(booking => {
        const masterClass = mockMasterClasses.find(mc => mc.id === booking.masterClassId);
        return {
          ...booking,
          masterClass: masterClass || null
        };
      });

      return enrichedBookings;
    } catch (error) {
      console.error('Ошибка при получении бронирований пользователя:', error);
      throw new Error('Не удалось получить бронирования');
    }
  }

  /**
   * Получить детали конкретного бронирования
   * @param {string} bookingId - ID бронирования
   * @param {string} userId - ID пользователя (для проверки прав)
   * @returns {Promise<Object>} Детали бронирования
   */
  async getBookingDetails(bookingId, userId) {
    try {
      let booking;
      
      if (this.useMockData) {
        // Ищем в mock данных
        booking = mockBookings.find(b => b.id === bookingId);
      } else {
        // Запрашиваем из внешнего API
        booking = null;
      }

      // Проверка прав доступа
      if (booking && booking.userId !== userId) {
        throw new Error('UNAUTHORIZED');
      }

      if (!booking) {
        throw new Error('BOOKING_NOT_FOUND');
      }

      // Обогащаем данными о мастер-классе
      const masterClass = mockMasterClasses.find(mc => mc.id === booking.masterClassId);
      return {
        ...booking,
        masterClass: masterClass || null
      };
    } catch (error) {
      console.error('Ошибка при получении деталей бронирования:', error);
      throw error; // Пробрасываем оригинальную ошибку
    }
  }

  /**
   * Проверить доступность мест на мастер-классе
   * @param {string} masterClassId - ID мастер-класса
   * @returns {Promise<Object>} Информация о доступности
   */
  async checkAvailability(masterClassId) {
    try {
      const masterClass = mockMasterClasses.find(mc => mc.id === masterClassId);
      
      if (!masterClass) {
        return {
          isAvailable: false,
          availableSlots: 0,
          message: 'Мастер-класс не найден'
        };
      }

      // Симуляция случайной конкуренции за места
      const hasAvailableSlots = Math.random() > 0.1; // 90% шанс что места есть
      
      return {
        isAvailable: hasAvailableSlots && masterClass.availableSlots > 0,
        availableSlots: hasAvailableSlots ? masterClass.availableSlots : 0,
        maxParticipants: masterClass.maxParticipants,
        masterClassId
      };
    } catch (error) {
      console.error('Ошибка при проверке доступности:', error);
      throw new Error('Не удалось проверить доступность');
    }
  }

  /**
   * Создать новое бронирование
   * @param {Object} data - Данные для бронирования
   * @param {string} data.userId - ID пользователя
   * @param {string} data.masterClassId - ID мастер-класса
   * @param {Array} data.rentalOptions - Опции проката
   * @param {string} data.notes - Дополнительные заметки
   * @returns {Promise<Object>} Созданное бронирование
   */
  async createBooking({ userId, masterClassId, rentalOptions = [], notes }) {
    try {
      // Проверка доступности (двойная проверка)
      const availability = await this.checkAvailability(masterClassId);
      if (!availability.isAvailable) {
        throw new Error('NO_AVAILABLE_SLOTS');
      }

      const masterClass = mockMasterClasses.find(mc => mc.id === masterClassId);
      if (!masterClass) {
        throw new Error('MASTER_CLASS_NOT_FOUND');
      }

      // Расчет стоимости
      const rentalTotal = rentalOptions.reduce((sum, option) => {
        const rental = masterClass.rentalOptions.find(ro => ro.id === option.id);
        return sum + (rental?.price || 0) * option.quantity;
      }, 0);

      const totalPrice = masterClass.price + rentalTotal;

      // Создание бронирования
      const newBooking = {
        id: `booking-${Date.now()}`,
        userId,
        masterClassId,
        status: 'confirmed',
        bookedAt: new Date().toISOString(),
        rentalOptions: rentalOptions.map(option => {
          const rental = masterClass.rentalOptions.find(ro => ro.id === option.id);
          return {
            id: option.id,
            name: rental?.name || 'Неизвестная опция',
            quantity: option.quantity,
            price: rental?.price || 0,
            totalPrice: (rental?.price || 0) * option.quantity
          };
        }),
        totalPrice,
        notes: notes || '',
        createdAt: new Date().toISOString()
      };

      // В реальном приложении здесь была бы запись в базу данных
      // mockBookings.push(newBooking);

      // Обновление доступных мест
      if (masterClass.availableSlots > 0) {
        masterClass.availableSlots -= 1;
      }

      return {
        ...newBooking,
        masterClass
      };
    } catch (error) {
      console.error('Ошибка при создании бронирования:', error);
      throw error; // Пробрасываем оригинальную ошибку
    }
  }

  /**
   * Отменить бронирование
   * @param {string} bookingId - ID бронирования
   * @param {string} userId - ID пользователя
   * @returns {Promise<Object>} Результат отмены
   */
  async cancelBooking(bookingId, userId) {
    try {
      const booking = mockBookings.find(b => b.id === bookingId);
      
      if (!booking) {
        throw new Error('BOOKING_NOT_FOUND');
      }

      if (booking.userId !== userId) {
        throw new Error('UNAUTHORIZED');
      }

      // Проверка времени до начала
      const masterClass = mockMasterClasses.find(mc => mc.id === booking.masterClassId);
      if (!masterClass) {
        throw new Error('MASTER_CLASS_NOT_FOUND');
      }

      const timeToStart = dayjs(masterClass.startTime).diff(dayjs(), 'minute');
      
      let refund = 0;
      let penalty = 0;
      let message = '';

      if (timeToStart > 24 * 60) {
        // Бесплатная отмена за 24+ часов
        refund = booking.totalPrice;
        message = 'Бесплатная отмена, полный возврат';
      } else if (timeToStart > 10) {
        // Отмена за 10+ минут
        penalty = booking.totalPrice * 0.5; // 50% штраф
        refund = booking.totalPrice - penalty;
        message = 'Отмена с удержанием 50% от суммы';
      } else {
        throw new Error('TOO_LATE_TO_CANCEL');
      }

      // Обновление статуса
      booking.status = 'cancelled';
      booking.cancelledAt = new Date().toISOString();

      // Освобождение места
      if (masterClass.availableSlots < masterClass.maxParticipants) {
        masterClass.availableSlots += 1;
      }

      return {
        success: true,
        bookingId,
        refund,
        penalty,
        message
      };
    } catch (error) {
      console.error('Ошибка при отмене бронирования:', error);
      throw error; // Пробрасываем оригинальную ошибку
    }
  }

  /**
   * Получить информацию об отмене
   * @param {string} bookingId - ID бронирования
   * @param {string} userId - ID пользователя
   * @returns {Promise<Object>} Информация об отмене
   */
  async getCancelInfo(bookingId, userId) {
    try {
      const booking = mockBookings.find(b => b.id === bookingId);
      
      if (!booking) {
        return null;
      }

      if (booking.userId !== userId) {
        return null;
      }

      if (booking.status !== 'confirmed') {
        return {
          canCancel: false,
          message: 'Бронирование уже отменено или завершено'
        };
      }

      const masterClass = mockMasterClasses.find(mc => mc.id === booking.masterClassId);
      if (!masterClass) {
        return {
          canCancel: false,
          message: 'Мастер-класс не найден'
        };
      }

      const timeToStart = dayjs(masterClass.startTime).diff(dayjs(), 'minute');
      
      if (timeToStart > 24 * 60) {
        return {
          canCancel: true,
          freeCancelUntil: dayjs(masterClass.startTime).subtract(24, 'hour').toISOString(),
          penalty: 0,
          message: 'Бесплатная отмена возможна до ' + 
                   dayjs(masterClass.startTime).subtract(24, 'hour').format('DD.MM.YYYY HH:mm')
        };
      } else if (timeToStart > 10) {
        return {
          canCancel: true,
          freeCancelUntil: null,
          penalty: booking.totalPrice * 0.5,
          message: 'Отмена возможна с удержанием 50% от суммы'
        };
      } else {
        return {
          canCancel: false,
          message: 'Отмена невозможна менее чем за 10 минут до начала'
        };
      }
    } catch (error) {
      console.error('Ошибка при получении информации об отмене:', error);
      throw new Error('Не удалось получить информацию об отмене');
    }
  }

  /**
   * Проверить возможность оценки бронирования
   * @param {string} bookingId - ID бронирования
   * @param {string} userId - ID пользователя
   * @returns {Promise<boolean>} Можно ли оценить
   */
  async canRateBooking(bookingId, userId) {
    try {
      const booking = mockBookings.find(b => b.id === bookingId);
      
      if (!booking || booking.userId !== userId) {
        return false;
      }

      if (booking.status !== 'completed') {
        return false;
      }

      // Проверяем что занятие уже завершилось
      const masterClass = mockMasterClasses.find(mc => mc.id === booking.masterClassId);
      if (!masterClass) {
        return false;
      }

      const isPast = dayjs(masterClass.endTime).isBefore(dayjs());
      return isPast;
    } catch (error) {
      console.error('Ошибка при проверке возможности оценки:', error);
      return false;
    }
  }

  /**
   * Создать оценку мастера
   * @param {Object} data - Данные оценки
   * @returns {Promise<Object>} Созданная оценка
   */
  async createRating({ bookingId, masterId, userId, stars, comment }) {
    try {
      // Проверка возможности оценки
      const canRate = await this.canRateBooking(bookingId, userId);
      if (!canRate) {
        throw new Error('CANNOT_RATE');
      }

      // Проверка что оценка еще не отправлена
      // В реальном приложении здесь была бы проверка в базе данных

      const newRating = {
        id: `rating-${Date.now()}`,
        bookingId,
        masterId,
        userId,
        stars,
        comment: comment || '',
        createdAt: new Date().toISOString(),
        status: 'pending' // На модерации
      };

      // В реальном приложении здесь была бы запись в базу данных

      return newRating;
    } catch (error) {
      console.error('Ошибка при создании оценки:', error);
      throw error; // Пробрасываем оригинальную ошибку
    }
  }

  /**
   * Получить mock бронирования пользователя
   * @param {string} userId - ID пользователя
   * @param {string} status - Фильтр по статусу
   * @returns {Array} Список бронирований
   */
  _getMockUserBookings(userId, status) {
    let filteredBookings = mockBookings.filter(b => b.userId === userId);
    
    if (status) {
      filteredBookings = filteredBookings.filter(b => {
        if (status === 'active') return b.status === 'confirmed';
        if (status === 'completed') return b.status === 'completed';
        if (status === 'cancelled') return b.status === 'cancelled';
        return true;
      });
    }

    return filteredBookings;
  }
}

module.exports = new BookingService();