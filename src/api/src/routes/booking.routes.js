const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');

/**
 * @swagger
 * /api/bookings:
 *   get:
 *     summary: Получить бронирования пользователя
 *     description: Возвращает список бронирований текущего пользователя
 *     tags: [Bookings]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, completed, cancelled]
 *         required: false
 *         description: Фильтр по статусу бронирования
 *     responses:
 *       200:
 *         description: Успешный ответ со списком бронирований
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Booking'
 *       400:
 *         description: Неверные параметры запроса
 *       401:
 *         description: Пользователь не авторизован
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.get('/', bookingController.getUserBookings);

/**
 * @swagger
 * /api/bookings/{id}:
 *   get:
 *     summary: Получить детали бронирования
 *     description: Возвращает детальную информацию о конкретном бронировании
 *     tags: [Bookings]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID бронирования
 *     responses:
 *       200:
 *         description: Успешный ответ с деталями бронирования
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Booking'
 *       403:
 *         description: Доступ к бронированию запрещен
 *       404:
 *         description: Бронирование не найдено
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.get('/:id', bookingController.getBookingDetails);

/**
 * @swagger
 * /api/bookings:
 *   post:
 *     summary: Создать новое бронирование
 *     description: Создает новое бронирование на мастер-класс
 *     tags: [Bookings]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - masterClassId
 *             properties:
 *               masterClassId:
 *                 type: string
 *                 description: ID мастер-класса
 *               rentalOptions:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     quantity:
 *                       type: integer
 *                       minimum: 0
 *               notes:
 *                 type: string
 *                 description: Дополнительные пожелания
 *     responses:
 *       201:
 *         description: Бронирование успешно создано
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Booking'
 *       400:
 *         description: Неверные данные для бронирования
 *       409:
 *         description: Нет свободных мест
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.post('/', bookingController.createBooking);

/**
 * @swagger
 * /api/bookings/{id}:
 *   delete:
 *     summary: Отменить бронирование
 *     description: Отменяет существующее бронирование
 *     tags: [Bookings]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID бронирования
 *     responses:
 *       200:
 *         description: Бронирование успешно отменено
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 bookingId:
 *                   type: string
 *                 refund:
 *                   type: number
 *                 penalty:
 *                   type: number
 *       400:
 *         description: Отмена невозможна
 *       403:
 *         description: Доступ запрещен
 *       404:
 *         description: Бронирование не найдено
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.delete('/:id', bookingController.cancelBooking);

/**
 * @swagger
 * /api/bookings/{id}/cancel-info:
 *   get:
 *     summary: Получить информацию об отмене
 *     description: Возвращает информацию о возможности и условиях отмены бронирования
 *     tags: [Bookings]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID бронирования
 *     responses:
 *       200:
 *         description: Успешный ответ с информацией об отмене
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 canCancel:
 *                   type: boolean
 *                 freeCancelUntil:
 *                   type: string
 *                   format: date-time
 *                 penalty:
 *                   type: number
 *                 message:
 *                   type: string
 *       404:
 *         description: Бронирование не найдено
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.get('/:id/cancel-info', bookingController.getCancelInfo);

/**
 * @swagger
 * /api/ratings:
 *   post:
 *     summary: Отправить оценку мастера
 *     description: Отправляет оценку мастера после завершенного занятия
 *     tags: [Ratings]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - bookingId
 *               - masterId
 *               - stars
 *             properties:
 *               bookingId:
 *                 type: string
 *               masterId:
 *                 type: string
 *               stars:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *               comment:
 *                 type: string
 *     responses:
 *       201:
 *         description: Оценка успешно отправлена
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 ratingId:
 *                   type: string
 *                 message:
 *                   type: string
 *       400:
 *         description: Оценка невозможна или неверные данные
 *       409:
 *         description: Оценка уже отправлена
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.post('/ratings', bookingController.submitRating);

module.exports = router;