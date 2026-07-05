const dayjs = require('dayjs');
const { mockMasterClasses } = require('../utils/mockData');
const externalApiService = require('./external-api.service');

/**
 * Сервис для работы с расписанием мастер-классов
 */
class ScheduleService {
  constructor() {
    // Для разработки используем mock данные
    // В production будет интеграция с внешним API
    this.useMockData = process.env.NODE_ENV !== 'production';
  }

  /**
   * Получить расписание мастер-классов
   * @param {Object} options - Опции фильтрации
   * @param {string} options.date - Дата для получения расписания (YYYY-MM-DD)
   * @param {string} options.programFilter - Фильтр по программе
   * @param {string} options.masterFilter - Фильтр по мастеру
   * @returns {Promise<Object>} Расписание
   */
  async getSchedule({ date, programFilter, masterFilter } = {}) {
    try {
      let scheduleData;
      
      if (this.useMockData) {
        // Используем mock данные для разработки
        scheduleData = this._getMockSchedule({ date, programFilter, masterFilter });
      } else {
        // Интеграция с внешним API существующего бэкенда
        scheduleData = await externalApiService.getSchedule({
          date,
          program: programFilter,
          master: masterFilter
        });
      }

      return scheduleData;
    } catch (error) {
      console.error('Ошибка при получении расписания:', error);
      throw new Error('Не удалось получить расписание');
    }
  }

  /**
   * Получить детали мастер-класса
   * @param {string} masterClassId - ID мастер-класса
   * @returns {Promise<Object>} Детали мастер-класса
   */
  async getMasterClassDetails(masterClassId) {
    try {
      let masterClass;
      
      if (this.useMockData) {
        // Ищем в mock данных
        masterClass = mockMasterClasses.find(mc => mc.id === masterClassId);
      } else {
        // Запрашиваем из внешнего API
        masterClass = await externalApiService.getMasterClassDetails(masterClassId);
      }

      return masterClass;
    } catch (error) {
      console.error('Ошибка при получении деталей мастер-класса:', error);
      throw new Error('Не удалось получить детали мастер-класса');
    }
  }

  /**
   * Проверить доступность мест на мастер-классе
   * @param {string} masterClassId - ID мастер-класса
   * @returns {Promise<Object>} Информация о доступности
   */
  async checkAvailability(masterClassId) {
    try {
      const masterClass = await this.getMasterClassDetails(masterClassId);
      
      if (!masterClass) {
        return null;
      }

      return {
        masterClassId,
        availableSlots: masterClass.availableSlots,
        maxParticipants: masterClass.maxParticipants,
        isAvailable: masterClass.availableSlots > 0,
        lastUpdated: new Date().toISOString()
      };
    } catch (error) {
      console.error('Ошибка при проверке доступности:', error);
      throw new Error('Не удалось проверить доступность');
    }
  }

  /**
   * Получить mock расписание (для разработки)
   * @param {Object} options - Опции фильтрации
   * @returns {Object} Mock расписание
   */
  _getMockSchedule({ date, programFilter, masterFilter } = {}) {
    const startDate = date ? dayjs(date) : dayjs();
    const endDate = startDate.add(6, 'day');
    
    // Генерируем расписание на 7 дней
    const days = [];
    for (let i = 0; i < 7; i++) {
      const currentDate = startDate.add(i, 'day');
      const dateStr = currentDate.format('YYYY-MM-DD');
      
      // Фильтруем мастер-классы по дате
      const dayMasterClasses = mockMasterClasses.filter(mc => {
        const mcDate = dayjs(mc.startTime).format('YYYY-MM-DD');
        const matchesDate = mcDate === dateStr;
        
        // Применяем дополнительные фильтры
        const matchesProgram = !programFilter || mc.program === programFilter;
        const matchesMaster = !masterFilter || mc.master.id === masterFilter;
        
        return matchesDate && matchesProgram && matchesMaster;
      });

      // Сортируем по времени начала
      const sortedMasterClasses = dayMasterClasses.sort(
        (a, b) => new Date(a.startTime) - new Date(b.startTime)
      );

      days.push({
        date: dateStr,
        dayOfWeek: currentDate.format('dddd'),
        masterClasses: sortedMasterClasses
      });
    }

    return {
      dateRange: {
        start: startDate.format('YYYY-MM-DD'),
        end: endDate.format('YYYY-MM-DD')
      },
      days: days.filter(day => day.masterClasses.length > 0),
      totalMasterClasses: days.reduce((sum, day) => sum + day.masterClasses.length, 0),
      lastUpdated: new Date().toISOString()
    };
  }
}

module.exports = new ScheduleService();