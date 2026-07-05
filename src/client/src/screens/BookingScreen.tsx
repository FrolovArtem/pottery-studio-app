import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  TextInput,
  Alert,
} from 'react-native';
import { useQuery, useMutation } from '@tanstack/react-query';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import dayjs from 'dayjs';
import 'dayjs/locale/ru';

import { RootStackParamList } from '../../App';
import apiService from '../services/api';
import { MasterClass, RentalOption, SelectedRentalOption } from '../types';
import ErrorBoundary from '../components/ErrorBoundary';
import EmptyState from '../components/EmptyState';

type BookingScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Booking'>;
type BookingScreenRouteProp = RouteProp<RootStackParamList, 'Booking'>;

// Устанавливаем русскую локаль для dayjs
dayjs.locale('ru');

// Mock данные пользователя (в реальном приложении из контекста/хранилища)
const MOCK_USER = {
  id: 'user-1',
  name: 'Тестовый Пользователь',
  email: 'test@example.com',
  phone: '+79161234567',
};

/**
 * Компонент выбора опции проката
 */
interface RentalOptionSelectorProps {
  option: RentalOption;
  selected: SelectedRentalOption | undefined;
  onChange: (quantity: number) => void;
}

const RentalOptionSelector: React.FC<RentalOptionSelectorProps> = ({
  option,
  selected,
  onChange,
}) => {
  const quantity = selected?.quantity || 0;
  const maxAvailable = option.availableCount || 10;

  const increment = () => {
    if (quantity < maxAvailable) {
      onChange(quantity + 1);
    }
  };

  const decrement = () => {
    if (quantity > 0) {
      onChange(quantity - 1);
    }
  };

  return (
    <View style={styles.rentalOption}>
      <View style={styles.rentalInfo}>
        <Text style={styles.rentalName}>{option.name}</Text>
        {option.description && (
          <Text style={styles.rentalDescription}>{option.description}</Text>
        )}
        <Text style={styles.rentalPrice}>{option.price} ₽</Text>
      </View>
      
      <View style={styles.rentalControls}>
        <TouchableOpacity
          style={[styles.quantityButton, quantity === 0 && styles.quantityButtonDisabled]}
          onPress={decrement}
          disabled={quantity === 0}
        >
          <Text style={styles.quantityButtonText}>-</Text>
        </TouchableOpacity>
        
        <Text style={styles.quantityText}>{quantity}</Text>
        
        <TouchableOpacity
          style={[styles.quantityButton, quantity >= maxAvailable && styles.quantityButtonDisabled]}
          onPress={increment}
          disabled={quantity >= maxAvailable}
        >
          <Text style={styles.quantityButtonText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

/**
 * Экран бронирования мастер-класса
 */
const BookingScreen: React.FC = () => {
  const navigation = useNavigation<BookingScreenNavigationProp>();
  const route = useRoute<BookingScreenRouteProp>();
  const { masterClassId } = route.params;

  const [selectedRentals, setSelectedRentals] = useState<SelectedRentalOption[]>([]);
  const [notes, setNotes] = useState('');
  const [isConfirming, setIsConfirming] = useState(false);

  // Запрос для получения деталей мастер-класса
  const {
    data: masterClass,
    isLoading,
    isError,
    error,
  } = useQuery<MasterClass>({
    queryKey: ['masterClassForBooking', masterClassId],
    queryFn: () => apiService.getMasterClassDetails(masterClassId),
  });

  // Мутация для создания бронирования
  const bookingMutation = useMutation({
    mutationFn: (bookingData: any) => apiService.createBooking(bookingData),
    onSuccess: (data) => {
      setIsConfirming(false);
      navigation.navigate('Success', { bookingId: data.id });
    },
    onError: (error: any) => {
      setIsConfirming(false);
      Alert.alert(
        'Ошибка бронирования',
        error?.error || 'Не удалось создать бронирование. Попробуйте еще раз.',
        [{ text: 'OK' }]
      );
    },
  });

  /**
   * Обработчик изменения количества опции проката
   */
  const handleRentalChange = (optionId: string, quantity: number) => {
    setSelectedRentals(prev => {
      const existing = prev.find(r => r.id === optionId);
      
      if (existing) {
        if (quantity === 0) {
          return prev.filter(r => r.id !== optionId);
        }
        return prev.map(r => 
          r.id === optionId 
            ? { ...r, quantity, totalPrice: r.price * quantity }
            : r
        );
      } else if (quantity > 0) {
        const option = masterClass?.rentalOptions.find(o => o.id === optionId);
        if (option) {
          return [...prev, {
            id: optionId,
            name: option.name,
            price: option.price,
            quantity,
            totalPrice: option.price * quantity,
          }];
        }
      }
      
      return prev;
    });
  };

  /**
   * Расчет итоговой стоимости
   */
  const totalPrice = useMemo(() => {
    const classPrice = masterClass?.price || 0;
    const rentalTotal = selectedRentals.reduce((sum, rental) => sum + rental.totalPrice, 0);
    return classPrice + rentalTotal;
  }, [masterClass, selectedRentals]);

  /**
   * Обработчик подтверждения бронирования
   */
  const handleConfirmBooking = () => {
    if (!masterClass) return;

    Alert.alert(
      'Подтверждение бронирования',
      `Вы уверены, что хотите записаться на мастер-класс "${masterClass.title}"?\n\nСтоимость: ${totalPrice.toLocaleString('ru-RU')} ₽`,
      [
        { text: 'Отмена', style: 'cancel' },
        { 
          text: 'Подтвердить', 
          style: 'default',
          onPress: () => {
            setIsConfirming(true);
            bookingMutation.mutate({
              masterClassId: masterClass.id,
              rentalOptions: selectedRentals.map(r => ({
                id: r.id,
                quantity: r.quantity,
              })),
              notes: notes.trim() || undefined,
            });
          }
        },
      ]
    );
  };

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
   * Рендер состояния загрузки
   */
  if (isLoading) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#8B4513" />
        <Text style={styles.loadingText}>Загружаем информацию для бронирования...</Text>
      </SafeAreaView>
    );
  }

  /**
   * Рендер состояния ошибки
   */
  if (isError || !masterClass) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <EmptyState
          icon="❌"
          title="Не удалось загрузить информацию"
          message={error?.error || 'Попробуйте вернуться назад'}
        />
        <TouchableOpacity 
          style={[styles.button, styles.backButton]} 
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Вернуться назад</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const dateTime = formatDateTime(masterClass.startTime);
  const hasSelectedRentals = selectedRentals.length > 0;

  return (
    <ErrorBoundary>
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Заголовок */}
          <View style={styles.header}>
            <Text style={styles.title}>Бронирование мастер-класса</Text>
            <Text style={styles.subtitle}>{masterClass.title}</Text>
          </View>

          {/* Информация о мастер-классе */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Информация о занятии</Text>
            <View style={styles.infoGrid}>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Дата</Text>
                <Text style={styles.infoValue}>{dateTime.date}</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Время</Text>
                <Text style={styles.infoValue}>{dateTime.time}</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Мастер</Text>
                <Text style={styles.infoValue}>{masterClass.master.name}</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Стоимость</Text>
                <Text style={styles.infoValue}>{masterClass.price.toLocaleString('ru-RU')} ₽</Text>
              </View>
            </View>
          </View>

          {/* Информация о пользователе */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ваши данные</Text>
            <View style={styles.userInfo}>
              <View style={styles.userInfoItem}>
                <Text style={styles.userInfoLabel}>Имя</Text>
                <Text style={styles.userInfoValue}>{MOCK_USER.name}</Text>
              </View>
              <View style={styles.userInfoItem}>
                <Text style={styles.userInfoLabel}>Телефон</Text>
                <Text style={styles.userInfoValue}>{MOCK_USER.phone}</Text>
              </View>
              <View style={styles.userInfoItem}>
                <Text style={styles.userInfoLabel}>Email</Text>
                <Text style={styles.userInfoValue}>{MOCK_USER.email}</Text>
              </View>
            </View>
          </View>

          {/* Опции проката */}
          {masterClass.rentalOptions && masterClass.rentalOptions.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Дополнительные опции</Text>
              <Text style={styles.sectionSubtitle}>
                Выберите необходимые инструменты и материалы
              </Text>
              
              <View style={styles.rentalOptionsList}>
                {masterClass.rentalOptions.map(option => {
                  const selected = selectedRentals.find(r => r.id === option.id);
                  return (
                    <RentalOptionSelector
                      key={option.id}
                      option={option}
                      selected={selected}
                      onChange={(quantity) => handleRentalChange(option.id, quantity)}
                    />
                  );
                })}
              </View>
            </View>
          )}

          {/* Дополнительные пожелания */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Дополнительные пожелания</Text>
            <Text style={styles.sectionSubtitle}>
              Укажите особенности, аллергии или другие важные детали
            </Text>
            
            <TextInput
              style={styles.notesInput}
              value={notes}
              onChangeText={setNotes}
              placeholder="Например: левша, аллергия на пыль, предпочитаю место у окна..."
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* Сводка стоимости */}
          <View style={styles.summarySection}>
            <Text style={styles.summaryTitle}>Сводка бронирования</Text>
            
            <View style={styles.summaryItems}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Мастер-класс</Text>
                <Text style={styles.summaryValue}>{masterClass.price.toLocaleString('ru-RU')} ₽</Text>
              </View>
              
              {selectedRentals.map(rental => (
                <View key={rental.id} style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>
                    {rental.name} × {rental.quantity}
                  </Text>
                  <Text style={styles.summaryValue}>{rental.totalPrice.toLocaleString('ru-RU')} ₽</Text>
                </View>
              ))}
              
              <View style={styles.summaryDivider} />
              
              <View style={styles.summaryTotal}>
                <Text style={styles.summaryTotalLabel}>Итого</Text>
                <Text style={styles.summaryTotalValue}>{totalPrice.toLocaleString('ru-RU')} ₽</Text>
              </View>
            </View>
          </View>

          {/* Информация об отмене */}
          <View style={styles.cancelInfo}>
            <Text style={styles.cancelInfoTitle}>Условия отмены</Text>
            <Text style={styles.cancelInfoText}>
              • Бесплатная отмена за 24 часа до начала занятия{'\n'}
              • Отмена менее чем за 10 минут до начала невозможна{'\n'}
              • При отмене мастерской вы получите уведомление и полный возврат
            </Text>
          </View>
        </ScrollView>

        {/* Кнопка подтверждения */}
        <View style={styles.footer}>
          <View style={styles.footerInfo}>
            <Text style={styles.footerTotal}>Итого: {totalPrice.toLocaleString('ru-RU')} ₽</Text>
            <Text style={styles.footerNote}>Оплата на месте в мастерской</Text>
          </View>
          
          <TouchableOpacity
            style={[
              styles.confirmButton,
              (isConfirming || bookingMutation.isLoading) && styles.confirmButtonDisabled,
            ]}
            onPress={handleConfirmBooking}
            disabled={isConfirming || bookingMutation.isLoading}
          >
            {isConfirming || bookingMutation.isLoading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.confirmButtonText}>Подтвердить бронирование</Text>
            )}
          </TouchableOpacity>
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
  scrollContent: {
    paddingBottom: 120,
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
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
  },
  infoItem: {
    width: '50%',
    paddingHorizontal: 8,
    marginBottom: 16,
  },
  infoLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  userInfo: {
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
    padding: 16,
  },
  userInfoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  userInfoLabel: {
    fontSize: 14,
    color: '#666',
  },
  userInfoValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  rentalOptionsList: {
    marginTop: 8,
  },
  rentalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  rentalInfo: {
    flex: 1,
    marginRight: 16,
  },
  rentalName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  rentalDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  rentalPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8B4513',
  },
  rentalControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#8B4513',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonDisabled: {
    backgroundColor: '#ccc',
  },
  quantityButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  quantityText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginHorizontal: 16,
    minWidth: 24,
    textAlign: 'center',
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#f8f8f8',
    minHeight: 100,
  },
  summarySection: {
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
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
  cancelInfo: {
    backgroundColor: '#fff3cd',
    margin: 20,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ffeaa7',
  },
  cancelInfoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: 8,
  },
  cancelInfoText: {
    fontSize: 14,
    color: '#856404',
    lineHeight: 20,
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
  footerInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  footerTotal: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#8B4513',
  },
  footerNote: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  confirmButton: {
    backgroundColor: '#8B4513',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmButtonDisabled: {
    backgroundColor: '#a67c52',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  button: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  backButton: {
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  backButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default BookingScreen;