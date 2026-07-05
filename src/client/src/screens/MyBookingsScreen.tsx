import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  RefreshControl,
  Alert,
} from 'react-native';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import dayjs from 'dayjs';
import 'dayjs/locale/ru';

import { RootStackParamList } from '../../App';
import apiService from '../services/api';
import { Booking } from '../types';
import ErrorBoundary from '../components/ErrorBoundary';
import EmptyState from '../components/EmptyState';

type MyBookingsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'MyBookings'>;

// Устанавливаем русскую локаль для dayjs
dayjs.locale('ru');

// Mock данные бронирований (в реальном приложении будут загружаться с API)
const MOCK_BOOKINGS: Booking[] = [
  {
    id: 'booking-1',
    userId: 'user-1',
    masterClassId: 'mc-1',
    status: 'confirmed',
    bookedAt: new Date().toISOString(),
    rentalOptions: [
      { id: 'rental-1', name: 'Инструменты для лепки', quantity: 1, price: 500, totalPrice: 500 },
    ],
    totalPrice: 2500,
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
  },
  {
    id: 'booking-2',
    userId: 'user-1',
    masterClassId: 'mc-2',
    status: 'completed',
    bookedAt: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 дня назад
    cancelledAt: undefined,
    rentalOptions: [],
    totalPrice: 2000,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    masterClass: {
      id: 'mc-2',
      title: 'Лепка для новичков',
      description: 'Базовый мастер-класс по лепке из глины',
      program: 'beginner',
      programTitle: 'Лепка для новичков',
      startTime: new Date(Date.now() - 86400000).toISOString(), // Вчера
      endTime: new Date(Date.now() - 86400000 + 7200000).toISOString(),
      duration: 120,
      master: {
        id: 'master-2',
        name: 'Мария Сидорова',
        bio: 'Художник-керамист',
        photoUrl: undefined,
        rating: 4.9,
        totalRatings: 32,
        specialties: ['painting', 'beginner'],
      },
      maxParticipants: 6,
      availableSlots: 6,
      price: 2000,
      location: {
        address: 'ул. Гончарная, д. 15, Москва',
        studio: 'Студия "Глина"',
        room: 'Малый зал',
      },
      requirements: ['Сменная одежда', 'Хорошее настроение'],
      includes: ['Глина', 'Инструкция', 'Чай/кофе'],
      rentalOptions: [],
      status: 'completed',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  },
  {
    id: 'booking-3',
    userId: 'user-1',
    masterClassId: 'mc-3',
    status: 'cancelled',
    bookedAt: new Date(Date.now() - 86400000 * 5).toISOString(), // 5 дней назад
    cancelledAt: new Date(Date.now() - 86400000 * 4).toISOString(), // 4 дня назад
    rentalOptions: [],
    totalPrice: 3000,
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    masterClass: {
      id: 'mc-3',
      title: 'Продвинутая лепка',
      description: 'Сложные техники лепки и декорирования',
      program: 'advanced',
      programTitle: 'Продвинутая лепка',
      startTime: new Date(Date.now() + 86400000 * 2).toISOString(), // Послезавтра
      endTime: new Date(Date.now() + 86400000 * 2 + 10800000).toISOString(),
      duration: 180,
      master: {
        id: 'master-3',
        name: 'Алексей Кузнецов',
        bio: 'Мастер по лепке из глины',
        photoUrl: undefined,
        rating: 4.7,
        totalRatings: 28,
        specialties: ['sculpting', 'advanced'],
      },
      maxParticipants: 8,
      availableSlots: 8,
      price: 3000,
      location: {
        address: 'ул. Гончарная, д. 15, Москва',
        studio: 'Студия "Глина"',
        room: 'Основной зал',
      },
      requirements: ['Опыт лепки', 'Сменная одежда'],
      includes: ['Глина', 'Инструкция', 'Чай/кофе', 'Обжиг изделия'],
      rentalOptions: [],
      status: 'scheduled',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  },
];

/**
 * Компонент карточки бронирования
 */
interface BookingCardProps {
  booking: Booking;
  onCancelPress: (bookingId: string) => void;
  onRatePress: (bookingId: string) => void;
}

const BookingCard: React.FC<BookingCardProps> = ({ booking, onCancelPress, onRatePress }) => {
  const navigation = useNavigation<MyBookingsScreenNavigationProp>();
  const masterClass = booking.masterClass!;

  /**
   * Форматирование даты и времени
   */
  const formatDateTime = (dateTime: string) => {
    return {
      date: dayjs(dateTime).format('D MMMM'),
      time: dayjs(dateTime).format('HH:mm'),
      relative: dayjs(dateTime).fromNow(),
    };
  };

  const startTime = formatDateTime(masterClass.startTime);
  const isPast = dayjs(masterClass.startTime).isBefore(dayjs());
  const isCancellable = booking.status === 'confirmed' && 
    dayjs(masterClass.startTime).diff(dayjs(), 'hour') > 24;
  const canRate = booking.status === 'completed' && !booking.cancelledAt;

  /**
   * Определение цвета статуса
   */
  const getStatusColor = () => {
    switch (booking.status) {
      case 'confirmed': return '#4caf50';
      case 'cancelled': return '#f44336';
      case 'completed': return '#2196f3';
      default: return '#999';
    }
  };

  /**
   * Определение текста статуса
   */
  const getStatusText = () => {
    switch (booking.status) {
      case 'confirmed': return 'Подтверждено';
      case 'cancelled': return 'Отменено';
      case 'completed': return 'Завершено';
      default: return 'Неизвестно';
    }
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => {
        // В реальном приложении здесь был бы переход к деталям бронирования
        navigation.navigate('MasterClassDetail', { masterClassId: masterClass.id });
      }}
      activeOpacity={0.7}
    >
      {/* Заголовок и статус */}
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {masterClass.title}
        </Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor() }]}>
          <Text style={styles.statusText}>{getStatusText()}</Text>
        </View>
      </View>

      {/* Дата и время */}
      <View style={styles.datetimeContainer}>
        <View style={styles.datetimeItem}>
          <Text style={styles.datetimeLabel}>Дата</Text>
          <Text style={styles.datetimeValue}>{startTime.date}</Text>
        </View>
        <View style={styles.datetimeDivider} />
        <View style={styles.datetimeItem}>
          <Text style={styles.datetimeLabel}>Время</Text>
          <Text style={styles.datetimeValue}>{startTime.time}</Text>
        </View>
        <View style={styles.datetimeDivider} />
        <View style={styles.datetimeItem}>
          <Text style={styles.datetimeLabel}>Мастер</Text>
          <Text style={styles.datetimeValue}>{masterClass.master.name}</Text>
        </View>
      </View>

      {/* Стоимость */}
      <View style={styles.priceContainer}>
        <Text style={styles.priceLabel}>Стоимость:</Text>
        <Text style={styles.priceValue}>{booking.totalPrice.toLocaleString('ru-RU')} ₽</Text>
      </View>

      {/* Дополнительная информация */}
      <View style={styles.infoContainer}>
        <Text style={styles.infoText}>
          Забронировано: {dayjs(booking.bookedAt).format('DD.MM.YYYY HH:mm')}
        </Text>
        {booking.cancelledAt && (
          <Text style={styles.cancelledText}>
            Отменено: {dayjs(booking.cancelledAt).format('DD.MM.YYYY HH:mm')}
          </Text>
        )}
        {booking.rentalOptions.length > 0 && (
          <Text style={styles.rentalText}>
            +{booking.rentalOptions.length} доп. опции
          </Text>
        )}
      </View>

      {/* Кнопки действий */}
      <View style={styles.actionsContainer}>
        {isCancellable && (
          <TouchableOpacity
            style={[styles.actionButton, styles.cancelButton]}
            onPress={() => onCancelPress(booking.id)}
          >
            <Text style={styles.cancelButtonText}>Отменить</Text>
          </TouchableOpacity>
        )}
        
        {canRate && (
          <TouchableOpacity
            style={[styles.actionButton, styles.rateButton]}
            onPress={() => onRatePress(booking.id)}
          >
            <Text style={styles.rateButtonText}>Оценить</Text>
          </TouchableOpacity>
        )}
        
        {!isCancellable && !canRate && (
          <Text style={styles.noActionsText}>
            {isPast ? 'Занятие завершено' : 'Действия недоступны'}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

/**
 * Экран "Мои записи"
 */
const MyBookingsScreen: React.FC = () => {
  const navigation = useNavigation<MyBookingsScreenNavigationProp>();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'active' | 'history'>('active');

  // В реальном приложении здесь были бы запросы к API
  const isLoading = false;
  const isError = false;
  const error = null;

  // Фильтрация бронирований по выбранной вкладке
  const filteredBookings = MOCK_BOOKINGS.filter(booking => {
    if (selectedTab === 'active') {
      return booking.status === 'confirmed';
    } else {
      return booking.status === 'completed' || booking.status === 'cancelled';
    }
  });

  /**
   * Обработчик обновления данных
   */
  const handleRefresh = async () => {
    setRefreshing(true);
    // В реальном приложении здесь был бы вызов refetch()
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  /**
   * Обработчик отмены бронирования
   */
  const handleCancelBooking = (bookingId: string) => {
    Alert.alert(
      'Отмена бронирования',
      'Вы уверены, что хотите отменить бронирование?',
      [
        { text: 'Нет', style: 'cancel' },
        { 
          text: 'Да, отменить', 
          style: 'destructive',
          onPress: () => {
            // В реальном приложении здесь был бы вызов API
            Alert.alert('Успех', 'Бронирование успешно отменено');
          }
        },
      ]
    );
  };

  /**
   * Обработчик оценки мастера
   */
  const handleRateBooking = (bookingId: string) => {
    Alert.alert(
      'Оценка мастера',
      'Эта функция будет доступна после завершения занятия',
      [{ text: 'OK' }]
    );
  };

  /**
   * Обработчик перехода к расписанию
   */
  const handleGoToSchedule = () => {
    navigation.navigate('Schedule');
  };

  /**
   * Рендер состояния загрузки
   */
  if (isLoading) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#8B4513" />
        <Text style={styles.loadingText}>Загружаем ваши записи...</Text>
      </SafeAreaView>
    );
  }

  /**
   * Рендер состояния ошибки
   */
  if (isError) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <EmptyState
          icon="❌"
          title="Не удалось загрузить записи"
          message={error?.error || 'Попробуйте обновить'}
        />
        <TouchableOpacity style={styles.retryButton} onPress={handleRefresh}>
          <Text style={styles.retryButtonText}>Повторить попытку</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  /**
   * Рендер пустого состояния
   */
  if (filteredBookings.length === 0) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <EmptyState
          icon="📅"
          title={
            selectedTab === 'active' 
              ? 'Нет активных записей' 
              : 'История записей пуста'
          }
          message={
            selectedTab === 'active'
              ? 'Запишитесь на мастер-класс чтобы увидеть его здесь'
              : 'После посещения мастер-классов они появятся здесь'
          }
        />
        {selectedTab === 'active' && (
          <TouchableOpacity style={styles.scheduleButton} onPress={handleGoToSchedule}>
            <Text style={styles.scheduleButtonText}>Перейти к расписанию</Text>
          </TouchableOpacity>
        )}
      </SafeAreaView>
    );
  }

  return (
    <ErrorBoundary>
      <SafeAreaView style={styles.container}>
        {/* Заголовок и вкладки */}
        <View style={styles.header}>
          <Text style={styles.title}>Мои записи</Text>
          
          <View style={styles.tabsContainer}>
            <TouchableOpacity
              style={[
                styles.tab,
                selectedTab === 'active' && styles.tabSelected,
              ]}
              onPress={() => setSelectedTab('active')}
            >
              <Text style={[
                styles.tabText,
                selectedTab === 'active' && styles.tabTextSelected,
              ]}>
                Активные ({MOCK_BOOKINGS.filter(b => b.status === 'confirmed').length})
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.tab,
                selectedTab === 'history' && styles.tabSelected,
              ]}
              onPress={() => setSelectedTab('history')}
            >
              <Text style={[
                styles.tabText,
                selectedTab === 'history' && styles.tabTextSelected,
              ]}>
                История ({MOCK_BOOKINGS.filter(b => b.status !== 'confirmed').length})
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Список бронирований */}
        <FlatList
          data={filteredBookings}
          renderItem={({ item }) => (
            <BookingCard
              booking={item}
              onCancelPress={handleCancelBooking}
              onRatePress={handleRateBooking}
            />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#8B4513']}
              tintColor="#8B4513"
            />
          }
          showsVerticalScrollIndicator={false}
        />

        {/* Статистика */}
        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {MOCK_BOOKINGS.filter(b => b.status === 'completed').length}
            </Text>
            <Text style={styles.statLabel}>Посещено</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {MOCK_BOOKINGS.filter(b => b.status === 'confirmed').length}
            </Text>
            <Text style={styles.statLabel}>Активно</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {MOCK_BOOKINGS.reduce((sum, b) => sum + b.totalPrice, 0).toLocaleString('ru-RU')} ₽
            </Text>
            <Text style={styles.statLabel}>Всего</Text>
          </View>
        </View>
      </SafeAreaView>
    </ErrorBoundary>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 6,
  },
  tabSelected: {
    backgroundColor: '#8B4513',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  tabTextSelected: {
    color: '#fff',
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    marginRight: 12,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 90,
    alignItems: 'center',
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  datetimeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  datetimeItem: {
    flex: 1,
    alignItems: 'center',
  },
  datetimeLabel: {
    fontSize: 11,
    color: '#999',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  datetimeValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  datetimeDivider: {
    width: 1,
    backgroundColor: '#e0e0e0',
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
  },
  priceValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#8B4513',
  },
  infoContainer: {
    marginBottom: 12,
  },
  infoText: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  cancelledText: {
    fontSize: 12,
    color: '#f44336',
    marginBottom: 4,
  },
  rentalText: {
    fontSize: 12,
    color: '#8B4513',
    fontWeight: '500',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  actionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    marginLeft: 8,
  },
  cancelButton: {
    backgroundColor: '#f44336',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  rateButton: {
    backgroundColor: '#ff9800',
  },
  rateButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  noActionsText: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  stats: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#8B4513',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#e0e0e0',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#8B4513',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  scheduleButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#8B4513',
    borderRadius: 8,
  },
  scheduleButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MyBookingsScreen;