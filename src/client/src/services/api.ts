import axios, { AxiosInstance, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ScheduleResponse,
  MasterClass,
  AvailabilityResponse,
  Booking,
  ApiError,
  ScheduleFilters
} from '../types';

/**
 * Конфигурация API
 */
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';

/**
 * Сервис для работы с API
 */
class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Интерцептор для добавления токена аутентификации
    this.client.interceptors.request.use(
      async (config) => {
        const token = await AsyncStorage.getItem('auth_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Интерцептор для обработки ошибок
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError<ApiError>) => {
        console.error('API Error:', error.response?.data || error.message);
        
        // Обработка специфических ошибок
        if (error.response?.status === 401) {
          // Неавторизован - очищаем токен
          AsyncStorage.removeItem('auth_token');
        }
        
        return Promise.reject(error.response?.data || { 
          error: 'Сетевая ошибка', 
          details: [error.message] 
        });
      }
    );
  }

  /**
   * Получить расписание мастер-классов
   */
  async getSchedule(filters?: ScheduleFilters): Promise<ScheduleResponse> {
    const params = new URLSearchParams();
    
    if (filters?.date) params.append('date', filters.date);
    if (filters?.program) params.append('program', filters.program);
    if (filters?.master) params.append('master', filters.master);

    const queryString = params.toString();
    const url = `/api/schedule${queryString ? `?${queryString}` : ''}`;
    
    const response = await this.client.get<ScheduleResponse>(url);
    return response.data;
  }

  /**
   * Получить детали мастер-класса
   */
  async getMasterClassDetails(id: string): Promise<MasterClass> {
    const response = await this.client.get<MasterClass>(`/api/schedule/${id}`);
    return response.data;
  }

  /**
   * Проверить доступность мест
   */
  async checkAvailability(masterClassId: string): Promise<AvailabilityResponse> {
    const response = await this.client.get<AvailabilityResponse>(
      `/api/schedule/${masterClassId}/availability`
    );
    return response.data;
  }

  /**
   * Получить бронирования пользователя
   */
  async getBookings(status?: 'active' | 'completed' | 'cancelled'): Promise<Booking[]> {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    
    const queryString = params.toString();
    const url = `/api/bookings${queryString ? `?${queryString}` : ''}`;
    
    const response = await this.client.get<Booking[]>(url);
    return response.data;
  }

  /**
   * Получить детали бронирования
   */
  async getBookingDetails(id: string): Promise<Booking> {
    const response = await this.client.get<Booking>(`/api/bookings/${id}`);
    return response.data;
  }

  /**
   * Создать бронирование
   */
  async createBooking(data: {
    masterClassId: string;
    rentalOptions: Array<{ id: string; quantity: number }>;
    notes?: string;
  }): Promise<Booking> {
    const response = await this.client.post<Booking>('/api/bookings', data);
    return response.data;
  }

  /**
   * Отменить бронирование
   */
  async cancelBooking(id: string): Promise<{ success: boolean; message?: string }> {
    const response = await this.client.delete(`/api/bookings/${id}`);
    return response.data;
  }

  /**
   * Получить информацию об отмене
   */
  async getCancelInfo(id: string): Promise<{
    canCancel: boolean;
    freeCancelUntil?: string;
    penalty?: number;
    message: string;
  }> {
    const response = await this.client.get(`/api/bookings/${id}/cancel-info`);
    return response.data;
  }

  /**
   * Отправить оценку мастера
   */
  async submitRating(data: {
    bookingId: string;
    masterId: string;
    stars: number;
    comment?: string;
  }): Promise<{ success: boolean; ratingId?: string }> {
    const response = await this.client.post('/api/ratings', data);
    return response.data;
  }

  /**
   * Вход в систему
   */
  async login(credentials: { email?: string; phone?: string; password: string }) {
    const response = await this.client.post('/api/auth/login', credentials);
    
    if (response.data.token) {
      await AsyncStorage.setItem('auth_token', response.data.token);
    }
    
    return response.data;
  }

  /**
   * Регистрация
   */
  async register(data: { email: string; phone: string; name: string; password: string }) {
    const response = await this.client.post('/api/auth/register', data);
    
    if (response.data.token) {
      await AsyncStorage.setItem('auth_token', response.data.token);
    }
    
    return response.data;
  }

  /**
   * Выход из системы
   */
  async logout(): Promise<void> {
    await AsyncStorage.removeItem('auth_token');
  }

  /**
   * Получить профиль пользователя
   */
  async getProfile() {
    const response = await this.client.get('/api/users/me');
    return response.data;
  }
}

// Экспортируем singleton экземпляр
export default new ApiService();