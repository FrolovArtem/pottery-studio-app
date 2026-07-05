const scheduleService = require('../services/schedule.service');
const { validateScheduleQuery } = require('../utils/validators');

/**
 * Контроллер для работы с расписанием
 */
class ScheduleController {
  /**
   * Получить расписание мастер-классов
   * @param {Object} req - Запрос
   * @param {Object} res - Ответ
   */
  async getSchedule(req, res, next) {
    try {
      // Валидация параметров запроса
      const { error, value } = validateScheduleQuery(req.query);
      if (error) {
        return res.status(400).json({
          error: 'Неверные параметры запроса',
          details: error.details.map(d => d.message)
        });
      }

      const { date, program, master } = value;
      
      // Получение расписания из сервиса
      const schedule = await scheduleService.getSchedule({
        date,
        programFilter: program,
        masterFilter: master
      });

      res.json(schedule);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Получить детали мастер-класса
   * @param {Object} req - Запрос
   * @param {Object} res - Ответ
   */
  async getMasterClassDetails(req, res, next) {
    try {
      const { id } = req.params;
      
      if (!id) {
        return res.status(400).json({
          error: 'ID мастер-класса обязателен'
        });
      }

      const masterClass = await scheduleService.getMasterClassDetails(id);
      
      if (!masterClass) {
        return res.status(404).json({
          error: 'Мастер-класс не найден'
        });
      }

      res.json(masterClass);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Проверить доступность мест на мастер-классе
   * @param {Object} req - Запрос
   * @param {Object} res - Ответ
   */
  async checkAvailability(req, res, next) {
    try {
      const { id } = req.params;
      
      if (!id) {
        return res.status(400).json({
          error: 'ID мастер-класса обязателен'
        });
      }

      const availability = await scheduleService.checkAvailability(id);
      
      if (!availability) {
        return res.status(404).json({
          error: 'Мастер-класс не найден'
        });
      }

      res.json(availability);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ScheduleController();