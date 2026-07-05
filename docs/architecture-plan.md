# Архитектурный план и схема данных

## Общая архитектура

```
┌─────────────────┐     ┌───────────────┐     ┌─────────────────┐
│   Мобильное     │────▶│   API Gateway │────▶│ Существующий    │
│   приложение    │     │   (Node.js)   │     │   бэкенд        │
│   (React Native)│◀────│               │◀────│   (Black-box)   │
└─────────────────┘     └───────────────┘     └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
    Устройство              Кэширование           База данных
    клиента                (Redis)                (PostgreSQL)
```

## Компоненты системы

### 1. Клиентское приложение (React Native)
- **Целевые платформы:** iOS 13+, Android 8+
- **Основные экраны:**
  - Расписание мастер-классов
  - Детальная информация о мастер-классе
  - Бронирование места
  - Мои записи (активные и история)
  - Оценка мастера
  - Профиль пользователя

### 2. API Gateway (Node.js + Express)
- **Назначение:** Прокси между клиентом и существующим бэкендом
- **Функции:**
  - Аутентификация/авторизация клиентов
  - Кэширование часто запрашиваемых данных
  - Валидация запросов
  - Преобразование форматов данных
  - Обработка ошибок и логирование

### 3. Существующий бэкенд (Black-box)
- **Предполагаемая архитектура:** Микросервисы или монолит
- **Предоставляет:** Все бизнес-логику, управление данными, транзакции
- **Интеграция:** Через REST API с четким контрактом

## Схема данных (API контракт)

### Основные сущности

```typescript
// Мастер-класс (занятие)
interface MasterClass {
  id: string;
  title: string;
  description: string;
  program: ProgramType; // "beginner", "wheel", "advanced"
  startTime: string; // ISO 8601
  duration: number; // минуты
  master: Master;
  maxParticipants: number;
  availableSlots: number;
  price: number;
  location: Location;
  status: "scheduled" | "cancelled" | "completed";
}

// Мастер
interface Master {
  id: string;
  name: string;
  bio: string;
  photoUrl?: string;
  rating: number; // 0-5
  totalRatings: number;
}

// Бронирование
interface Booking {
  id: string;
  userId: string;
  masterClassId: string;
  status: "confirmed" | "cancelled" | "completed";
  bookedAt: string;
  cancelledAt?: string;
  rentalOptions: RentalOption[];
  totalPrice: number;
  notes?: string;
}

// Опции проката
interface RentalOption {
  id: string;
  name: string; // "Инструменты", "Фартук", "Материалы"
  price: number;
  quantity: number;
}

// Пользователь
interface User {
  id: string;
  email: string;
  phone: string;
  name: string;
  avatarUrl?: string;
  loyaltyPoints: number;
  totalVisits: number;
}

// Оценка
interface Rating {
  id: string;
  bookingId: string;
  masterId: string;
  userId: string;
  stars: number; // 1-5
  comment?: string;
  createdAt: string;
  status: "pending" | "approved" | "rejected";
}
```

## API Endpoints

### Расписание
- `GET /api/schedule` - получить расписание на 7 дней
- `GET /api/schedule?date=2024-01-15` - получить расписание на конкретную дату
- `GET /api/schedule/filter?program=wheel&master=123` - фильтровать расписание

### Бронирование
- `GET /api/bookings` - получить бронирования пользователя
- `GET /api/bookings/:id` - получить детали бронирования
- `POST /api/bookings` - создать новое бронирование
- `DELETE /api/bookings/:id` - отменить бронирование

### Мастер-классы
- `GET /api/master-classes/:id` - получить детали мастер-класса
- `GET /api/master-classes/:id/availability` - проверить доступность мест

### Оценки
- `GET /api/masters/:id/ratings` - получить оценки мастера
- `POST /api/ratings` - создать оценку
- `GET /api/bookings/:id/can-rate` - проверить возможность оценки

### Пользователи
- `POST /api/auth/register` - регистрация
- `POST /api/auth/login` - вход
- `GET /api/users/me` - получить профиль
- `PUT /api/users/me` - обновить профиль

## Технологический стек

### Фронтенд (мобильное приложение)
- **Фреймворк:** React Native 0.72+
- **Навигация:** React Navigation 6.x
- **Состояние:** React Query (TanStack Query) для серверного состояния
- **UI библиотеки:** React Native Paper или NativeBase
- **Уведомления:** React Native Firebase Cloud Messaging
- **Тестирование:** Jest + React Native Testing Library

### Бэкенд (API Gateway)
- **Фреймворк:** Node.js + Express.js
- **Аутентификация:** JWT + refresh tokens
- **Кэширование:** Redis для расписания
- **Валидация:** Joi или Zod
- **Логирование:** Winston + Morgan
- **Документация:** Swagger/OpenAPI
- **Контейнеризация:** Docker

### Инфраструктура
- **Хостинг:** AWS ECS или Heroku для MVP
- **База данных:** PostgreSQL (уже есть в существующем бэкенде)
- **Кэш:** Redis Cloud или AWS ElastiCache
- **CDN:** CloudFront для статических файлов
- **Мониторинг:** Sentry для ошибок, Datadog для метрик

## Модель безопасности

### Аутентификация
- Email/phone + пароль для регистрации
- JWT токены с коротким временем жизни (15 минут)
- Refresh tokens для обновления сессий
- Сохранение токенов в secure storage устройства

### Авторизация
- Роли: `client`, `master`, `admin` (последние две уже реализованы)
- Проверка прав доступа к ресурсам
- Валидация владения ресурсами (только свои бронирования)

### Защита данных
- HTTPS для всех коммуникаций
- Хэширование паролей (bcrypt)
- Защита от CSRF и XSS атак
- Валидация всех входящих данных
- Rate limiting для API endpoints

## Масштабирование

### Вертикальное
- Увеличение ресурсов сервера API Gateway
- Оптимизация запросов к существующему бэкенду
- Кэширование часто запрашиваемых данных

### Горизонтальное
- Load balancer перед API Gateway
- Репликация Redis для кэша
- CDN для статических ресурсов приложения

## Резервное копирование и восстановление
- Daily backups базы данных существующего бэкенда
- Мониторинг здоровья API
- Автоматическое оповещение при сбоях
- План восстановления на случай отказа существующего бэкенда

## Ограничения и риски
1. **Зависимость от существующего бэкенда:** Любые изменения в его API требуют обновления контракта
2. **Производительность:** Скорость работы системы зависит от существующего бэкенда
3. **Безопасность:** Необходимо доверить критическую бизнес-логику существующему бэкенду
4. **Масштабируемость:** Ограничена возможностями существующего бэкенда