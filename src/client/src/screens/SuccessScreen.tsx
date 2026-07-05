import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import dayjs from 'dayjs';
import 'dayjs/locale/ru';

import { RootStackParamList } from '../../App';
import { Booking } from '../types';

type SuccessScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Success'>;
type SuccessScreenRouteProp = RouteProp<RootStackParamList, 'Success'>;

// Устанавливаем русскую локаль для dayjs
dayjs.locale('ru');

// Mock данные бронирования (в реальном приложении будут загружаться по ID)
const MOCK_BOOKING: Booking = {
  id: 'booking-123',
  userId: 'user-1',
  masterClassId: 'mc-1',
  status: 'confirmed',
  bookedAt: new Date().toISOString(),
  rentalOptions: [
    { id: 'rental-1', name: 'Инструменты для лепки', quantity: 1, price: 500, totalPrice: 500 },
    { id: 'rental-2', name: 'Защитный фартук', quantity: 1, price: 300, totalPrice: 300 },
  ],
  totalPrice: 2800,
  notes: 'Предпочитаю место у окна',
  createdAt: new Date().toISOString(),
  masterClass: {
    id: 'mc-1',
    title: 'Гончарный круг для начинающих',
    description: 'Увлекательный мастер-класс по работе на гончарном круге',
    program: 'wheel',
    programTitle: 'Гончарный круг',
    startTime: new Date(Date.now() + 86400000).toISOString(), // Завтра
    endTime: new Date(Date.now() + 86400000 + 9000000).toISOString(),
    duration: 150,
    master: {
      id: 'master-1',
      name: 'Иван Петров',
      bio: 'Опытный гончар с 10-летним стажем',
      photoUrl: undefined,
      rating: 4.8,
      totalRatings: 47,
      specialties: ['wheel', 'sculpting'],
    },
    maxParticipants: 10,
    availableSlots: 9,
    price: 2000,
    location: {
      address: 'ул. Гончарная, д. 15, Москва',
      studio: 'Студия "Глина"',
      room: 'Основной зал',
    },
    requirements: ['Сменная одежда', 'Хорошее настроение'],
    includes: ['Глина', 'Инструкция', 'Чай/кофе', 'Фотосессия'],
    rentalOptions: [],
    status: 'scheduled',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
};

/**
 * Экран успешного бронирования
 */
const SuccessScreen: React.FC = () => {
  const navigation = useNavigation<SuccessScreenNavigationProp>();
  const route = useRoute<SuccessScreenRouteProp>();
  const { bookingId } = route.params;

  // В реальном приложении здесь был бы запрос к API по bookingId
  const booking = MOCK_BOOKING;

  /**
   * Форматирование даты и времени
   */
  const formatDateTime = (dateTime: string) => {
    return {
      date: dayjs(dateTime).format('D MMMM YYYY'),
      time: dayjs(dateTime).format('HH:mm'),
      dayOfWeek: dayjs(dateTime).format('dddd'),
    };
  };

  /**
   * Обработчик перехода к расписанию
   */
  const handleGoToSchedule = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Schedule' }],
    });
  };

  /**
   * Обработчик перехода к моим записям
   */
  const handleGoToMyBookings = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Schedule' }, { name: 'MyBookings' }],
    });
  };

  const dateTime = formatDateTime(booking.masterClass!.startTime);
  const bookedAt = dayjs(booking.bookedAt).format('DD.MM.YYYY HH:mm');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Иконка успеха */}
        <View style={styles.successIcon}>
          <Text style={styles.successIconText}>✅</Text>
        </View>

        {/* Заголовок */}
        <View style={styles.header}>
          <Text style={styles.title}>Запись подтверждена!</Text>
          <Text style={styles.subtitle}>
            Вы успешно записались на мастер-класс
          </Text>
        </View>

        {/* Информация о бронировании */}
        <View style={styles.bookingInfo}>
          <Text style={styles.bookingInfoTitle}>Детали бронирования</Text>
          
          <View style={styles.bookingInfoGrid}>
            <View style={styles.bookingInfoItem}>
              <Text style={styles.bookingInfoLabel}>Номер брони</Text>
              <Text style={styles.bookingInfoValue}>{bookingId}</Text>
            </View>
            <View style={styles.bookingInfoItem}>
              <Text style={styles.bookingInfoLabel}>Дата создания</Text>
              <Text style={styles.bookingInfoValue}>{bookedAt}</Text>
            </View>
            <View style={styles.bookingInfoItem}>
              <Text style={styles.bookingInfoLabel}>Статус</Text>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>Подтверждено</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Информация о мастер-классе */}
        <View style={styles.classInfo}>
          <Text style={styles.classInfoTitle}>{booking.masterClass!.title}</Text>
          
          <View style={styles.classDetails}>
            <View style={styles.classDetailItem}>
              <Text style={styles.classDetailLabel}>Дата</Text>
              <Text style={styles.classDetailValue}>{dateTime.date}</Text>
              <Text style={styles.classDetailSubvalue}>{dateTime.dayOfWeek}</Text>
            </View>
            
            <View style={styles.classDetailDivider} />
            
            <View style={styles.classDetailItem}>
              <Text style={styles.classDetailLabel}>Время</Text>
              <Text style={styles.classDetailValue}>{dateTime.time}</Text>
              <Text style={styles.classDetailSubvalue}>
                {Math.floor(booking.masterClass!.duration / 60)}ч {booking.masterClass!.duration % 60}мин
              </Text>
            </View>
            
            <View style={styles.classDetailDivider} />
            
            <View style={styles.classDetailItem}>
              <Text style={styles.classDetailLabel}>Мастер</Text>
              <Text style={styles.classDetailValue}>{booking.masterClass!.master.name}</Text>
              <Text style={styles.classDetailSubvalue}>
                ★ {booking.masterClass!.master.rating.toFixed(1)}
              </Text>
            </View>
          </View>

          <View style={styles.location}>
            <Text style={styles.locationLabel}>Место проведения</Text>
            <Text style={styles.locationValue}>{booking.masterClass!.location.studio}</Text>
            <Text style={styles.locationAddress}>{booking.masterClass!.location.address}</Text>
            <Text style={styles.locationRoom}>Зал: {booking.masterClass!.location.room}</Text>
          </View>
        </View>

        {/* Дополнительные опции */}
        {booking.rentalOptions.length > 0 && (
          <View style={styles.rentalOptions}>
            <Text style={styles.rentalOptionsTitle}>Дополнительные опции</Text>
            {booking.rentalOptions.map(option => (
              <View key={option.id} style={styles.rentalOption}>
                <Text style={styles.rentalOptionName}>{option.name}</Text>
                <Text style={styles.rentalOptionDetails}>
                  {option.quantity} × {option.price} ₽ = {option.totalPrice} ₽
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Дополнительные пожелания */}
        {booking.notes && (
          <View style={styles.notes}>
            <Text style={styles.notesTitle}>Ваши пожелания</Text>
            <Text style={styles.notesText}>{booking.notes}</Text>
          </View>
        )}

        {/* Стоимость */}
        <View style={styles.summary}>
          <Text style={styles.summaryTitle}>Стоимость</Text>
          
          <View style={styles.summaryItems}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Мастер-класс</Text>
              <Text style={styles.summaryValue}>{booking.masterClass!.price.toLocaleString('ru-RU')} ₽</Text>
            </View>
            
            {booking.rentalOptions.map(option => (
              <View key={option.id} style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>{option.name}</Text>
                <Text style={styles.summaryValue}>{option.totalPrice.toLocaleString('ru-RU')} ₽</Text>
              </View>
            ))}
            
            <View style={styles.summaryDivider} />
            
            <View style={styles.summaryTotal}>
              <Text style={styles.summaryTotalLabel}>Итого к оплате</Text>
              <Text style={styles.summaryTotalValue}>{booking.totalPrice.toLocaleString('ru-RU')} ₽</Text>
            </View>
          </View>
        </View>

        {/* Важная информация */}
        <View style={styles.importantInfo}>
          <Text style={styles.importantInfoTitle}>Важная информация</Text>
          <View style={styles.importantInfoList}>
            <View style={styles.importantInfoItem}>
              <Text style={styles.importantInfoIcon}>📍</Text>
              <Text style={styles.importantInfoText}>
                Приходите за 10-15 минут до начала занятия
              </Text>
            </View>
            <View style={styles.importantInfoItem}>
              <Text style={styles.importantInfoIcon}>👕</Text>
              <Text style={styles.importantInfoText}>
                Наденьте сменную одежду (можно испачкаться)
              </Text>
            </View>
            <View style={styles.importantInfoItem}>
              <Text style={styles.importantInfoIcon}>📱</Text>
              <Text style={styles.importantInfoText}>
                Возьмите с собой телефон для фотосессии
              </Text>
            </View>
            <View style={styles.importantInfoItem}>
              <Text style={styles.importantInfoIcon}>⏰</Text>
              <Text style={styles.importantInfoText}>
                Бесплатная отмена за 24 часа до начала
              </Text>
            </View>
          </View>
        </View>

        {/* Уведомления */}
        <View style={styles.notifications}>
          <Text style={styles.notificationsTitle}>Уведомления</Text>
          <Text style={styles.notificationsText}>
            Мы отправим вам напоминание за 24 часа до начала занятия.
            Все изменения статуса бронирования также будут приходить в уведомлениях.
          </Text>
        </View>
      </ScrollView>

      {/* Кнопки действий */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.actionButton, styles.primaryButton]}
          onPress={handleGoToSchedule}
        >
          <Text style={styles.primaryButtonText}>Вернуться к расписанию</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, styles.secondaryButton]}
          onPress={handleGoToMyBookings}
        >
          <Text style={styles.secondaryButtonText}>Мои записи</Text>
        </TouchableOpacity>
        
        <Text style={styles.footerNote}>
          Подробности бронирования также доступны в разделе "Мои записи"
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    paddingBottom: 180,
  },
  successIcon: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 24,
  },
  successIconText: {
    fontSize: 80,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  bookingInfo: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  bookingInfoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  bookingInfoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
  },
  bookingInfoItem: {
    width: '50%',
    paddingHorizontal: 8,
    marginBottom: 16,
  },
  bookingInfoLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  bookingInfoValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  statusBadge: {
    backgroundColor: '#4caf50',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  statusText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  classInfo: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  classInfoTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  classDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  classDetailItem: {
    flex: 1,
    alignItems: 'center',
  },
  classDetailLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  classDetailValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  classDetailSubvalue: {
    fontSize: 14,
    color: '#666',
  },
  classDetailDivider: {
    width: 1,
    backgroundColor: '#e0e0e0',
    marginHorizontal: 10,
  },
  location: {
    backgroundColor: '#f8f8f8',
    padding: 16,
    borderRadius: 8,
  },
  locationLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    fontWeight: '500',
  },
  locationValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  locationAddress: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  locationRoom: {
    fontSize: 14,
    color: '#8B4513',
    fontWeight: '500',
  },
  rentalOptions: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  rentalOptionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  rentalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  rentalOptionName: {
    fontSize: 16,
    color: '#333',
  },
  rentalOptionDetails: {
    fontSize: 16,
    color: '#666',
  },
  notes: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  notesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  notesText: {
    fontSize: 16,
    color: '#444',
    lineHeight: 22,
    fontStyle: 'italic',
  },
  summary: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  summaryItems: {
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
    padding: 16,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 16,
    color: '#666',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 12,
  },
  summaryTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryTotalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  summaryTotalValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#8B4513',
  },
  importantInfo: {
    backgroundColor: '#e8f5e8',
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#c8e6c9',
  },
  importantInfoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2e7d32',
    marginBottom: 16,
  },
  importantInfoList: {
    marginTop: 8,
  },
  importantInfoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  importantInfoIcon: {
    marginRight: 12,
    marginTop: 2,
    fontSize: 20,
  },
  importantInfoText: {
    fontSize: 16,
    color: '#2e7d32',
    flex: 1,
    lineHeight: 22,
  },
  notifications: {
    backgroundColor: '#e3f2fd',
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#bbdefb',
  },
  notificationsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1565c0',
    marginBottom: 12,
  },
  notificationsText: {
    fontSize: 16,
    color: '#1565c0',
    lineHeight: 22,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  actionButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryButton: {
    backgroundColor: '#8B4513',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  secondaryButton: {
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  secondaryButtonText: {
    color: '#666',
    fontSize: 18,
    fontWeight: '600',
  },
  footerNote: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
  },
});

export default SuccessScreen;