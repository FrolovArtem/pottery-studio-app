/**
 * Типы данных для приложения гончарной мастерской
 */

// Мастер-класс
export interface MasterClass {
  id: string;
  title: string;
  description: string;
  program: 'beginner' | 'wheel' | 'advanced' | 'kids';
  programTitle: string;
  startTime: string; // ISO 8601
  endTime: string; // ISO 8601
  duration: number; // минуты
  master: Master;
  maxParticipants: number;
  availableSlots: number;
  price: number;
  location: Location;
  requirements: string[];
  includes: string[];
  rentalOptions: RentalOption[];
  status: 'scheduled' | 'cancelled' | 'completed';
  createdAt: string;
  updatedAt: string;
}

// Мастер
export interface Master {
  id: string;
  name: string;
  bio: string;
  photoUrl?: string;
  rating: number;
  totalRatings: number;
  specialties: string[];
}

// Опция проката
export interface RentalOption {
  id: string;
  name: string;
  description?: string;
  price: number;
  availableCount?: number | null;
  category: string;
}

// Бронирование
export interface Booking {
  id: string;
  userId: string;
  masterClassId: string;
  masterClass?: MasterClass;
  status: 'confirmed' | 'cancelled' | 'completed';
  bookedAt: string;
  cancelledAt?: string;
  rentalOptions: SelectedRentalOption[];
  totalPrice: number;
  notes?: string;
  createdAt: string;
}

// Выбранная опция проката
export interface SelectedRentalOption {
  id: string;
  name: string;
  quantity: number;
  price: number;
  totalPrice: number;
}

// Пользователь
export interface User {
  id: string;
  email: string;
  phone: string;
  name: string;
  avatarUrl?: string;
  loyaltyPoints: number;
  totalVisits: number;
  createdAt: string;
}

// Оценка
export interface Rating {
  id: string;
  bookingId: string;
  masterId: string;
  userId: string;
  stars: number; // 1-5
  comment?: string;
  createdAt: string;
  status: 'pending' | 'approved' | 'rejected';
}

// Расписание на день
export interface ScheduleDay {
  date: string;
  dayOfWeek: string;
  masterClasses: MasterClass[];
}

// Ответ API для расписания
export interface ScheduleResponse {
  dateRange: {
    start: string;
    end: string;
  };
  days: ScheduleDay[];
  totalMasterClasses: number;
  lastUpdated: string;
}

// Ответ API для доступности
export interface AvailabilityResponse {
  masterClassId: string;
  availableSlots: number;
  maxParticipants: number;
  isAvailable: boolean;
  lastUpdated: string;
}

// Местоположение
export interface Location {
  address: string;
  studio: string;
  room: string;
}

// Ошибка API
export interface ApiError {
  error: string;
  details?: string[];
  code?: string;
}

// Состояние загрузки
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

// Фильтры расписания
export interface ScheduleFilters {
  date?: string;
  program?: string;
  master?: string;
}