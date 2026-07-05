const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/schedule.controller');

// Middleware для кэширования
const cacheMiddleware = require('../middleware/cache.middleware');

/**
 * @swagger
 * /api/schedule:
 *   get:
 *     summary: Получить расписание мастер-классов
 *     description: Возвращает расписание на 7 дней от текущей даты или на указанную дату
 *     tags: [Schedule]
 *     parameters:
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         required: false
 *         description: Дата для получения расписания (формат YYYY-MM-DD)
 *       - in: query
 *         name: program
 *         schema:
 *           type: string
 *         required: false
 *         description: Фильтр по программе (beginner, wheel, advanced)
 *       - in: query
 *         name: master
 *         schema:
 *           type: string
 *         required: false
 *         description: ID мастера для фильтрации
 *     responses:
 *       200:
 *         description: Успешный ответ с расписанием
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 dateRange:
 *                   type: object
 *                   properties:
 *                     start:
 *                       type: string
 *                       format: date
 *                     end:
 *                       type: string
 *                       format: date
 *                 days:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                         format: date
 *                       masterClasses:
 *                         type: array
 *                         items:
 *                           $ref: '#/components/schemas/MasterClass'
 *       400:
 *         description: Неверные параметры запроса
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.get('/', cacheMiddleware(300), scheduleController.getSchedule);

/**
 * @swagger
 * /api/schedule/{id}:
 *   get:
 *     summary: Получить детали мастер-класса
 *     description: Возвращает детальную информацию о конкретном мастер-классе
 *     tags: [Schedule]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID мастер-класса
 *     responses:
 *       200:
 *         description: Успешный ответ с деталями мастер-класса
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MasterClass'
 *       404:
 *         description: Мастер-класс не найден
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.get('/:id', scheduleController.getMasterClassDetails);

/**
 * @swagger
 * /api/schedule/{id}/availability:
 *   get:
 *     summary: Проверить доступность мест
 *     description: Возвращает количество свободных мест на мастер-классе
 *     tags: [Schedule]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID мастер-класса
 *     responses:
 *       200:
 *         description: Успешный ответ с информацией о доступности
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 masterClassId:
 *                   type: string
 *                 availableSlots:
 *                   type: integer
 *                 maxParticipants:
 *                   type: integer
 *                 isAvailable:
 *                   type: boolean
 *       404:
 *         description: Мастер-класс не найден
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.get('/:id/availability', scheduleController.checkAvailability);

module.exports = router;