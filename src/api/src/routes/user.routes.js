const express = require('express');
const router = express.Router();

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Регистрация пользователя
 *     description: Создает нового пользователя
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - phone
 *               - name
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               phone:
 *                 type: string
 *               name:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: Пользователь успешно зарегистрирован
 *       400:
 *         description: Неверные данные для регистрации
 *       409:
 *         description: Пользователь уже существует
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.post('/auth/register', (req, res) => {
  res.status(201).json({
    success: true,
    message: 'Регистрация пользователя',
    userId: 'user-' + Date.now(),
    token: 'mock-jwt-token-' + Date.now()
  });
});

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Вход пользователя
 *     description: Аутентификация пользователя
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Успешная аутентификация
 *       401:
 *         description: Неверные учетные данные
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.post('/auth/login', (req, res) => {
  res.json({
    success: true,
    message: 'Вход пользователя',
    userId: 'user-1',
    token: 'mock-jwt-token',
    user: {
      id: 'user-1',
      email: 'test@example.com',
      phone: '+79161234567',
      name: 'Тестовый Пользователь',
      loyaltyPoints: 150,
      totalVisits: 5
    }
  });
});

/**
 * @swagger
 * /api/users/me:
 *   get:
 *     summary: Получить профиль пользователя
 *     description: Возвращает информацию о текущем пользователе
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Успешный ответ с профилем пользователя
 *       401:
 *         description: Пользователь не авторизован
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.get('/users/me', (req, res) => {
  res.json({
    id: 'user-1',
    email: 'test@example.com',
    phone: '+79161234567',
    name: 'Тестовый Пользователь',
    loyaltyPoints: 150,
    totalVisits: 5,
    createdAt: new Date().toISOString()
  });
});

/**
 * @swagger
 * /api/users/me:
 *   put:
 *     summary: Обновить профиль пользователя
 *     description: Обновляет информацию о текущем пользователе
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               phone:
 *                 type: string
 *     responses:
 *       200:
 *         description: Профиль успешно обновлен
 *       400:
 *         description: Неверные данные для обновления
 *       401:
 *         description: Пользователь не авторизован
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.put('/users/me', (req, res) => {
  res.json({
    success: true,
    message: 'Профиль обновлен',
    user: {
      id: 'user-1',
      email: 'test@example.com',
      phone: '+79161234567',
      name: req.body.name || 'Тестовый Пользователь',
      loyaltyPoints: 150,
      totalVisits: 5,
      updatedAt: new Date().toISOString()
    }
  });
});

module.exports = router;