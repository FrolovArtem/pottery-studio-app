import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  Image,
  RefreshControl,
} from 'react-native';
import { useQuery, useMutation } from '@tanstack/react-query';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import dayjs from 'dayjs';
import 'dayjs/locale/ru';

import { RootStackParamList } from '../../App';
import apiService from '../services/api';
import { MasterClass, AvailabilityResponse } from '../types';
import ErrorBoundary from '../components/ErrorBoundary';
import EmptyState from '../components/EmptyState';

type MasterClassDetailScreenNavigationProp = StackNavigationProp<RootStackParamList, 'MasterClassDetail'>;
type MasterClassDetailScreenRouteProp = RouteProp<RootStackParamList, 'MasterClassDetail'>;

// Устанавливаем русскую локаль для dayjs
dayjs.locale('ru');

/**
 * Экран деталей мастер-класса
 */
const MasterClassDetailScreen: React.FC = () => {
  const navigation = useNavigation<MasterClassDetailScreenNavigationProp>();
  const route = useRoute<MasterClassDetailScreenRouteProp>();
  const { masterClassId } = route.params;

  const [refreshing, setRefreshing] = useState(false);

  // Запрос для получения деталей мастер-класса
  const {
    data: masterClass,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<MasterClass>({
    queryKey: ['masterClass', masterClassId],
    queryFn: () => apiService.getMasterClassDetails(masterClassId),
    staleTime: 2 * 60 * 1000, // 2 минуты
    retry: 2,
  });

  // Запрос для проверки доступности
  const {
    data: availability,
    isLoading: isLoadingAvailability,
    refetch: refetchAvailability,
  } = useQuery<AvailabilityResponse>({
    queryKey: ['availability', masterClassId],
    queryFn: () => apiService.checkAvailability(masterClassId),
    staleTime: 30 * 1000, // 30 секунд
    refetchInterval: 30 * 1000, // Автообновление каждые 30 секунд
  });

  /**
   * Обработчик обновления данных
   */
  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetch(), refetchAvailability()]);
    setRefreshing(false);
  };

  /**
   * Обработчик перехода к бронированию
   */
  const handleBookPress = () => {
    if (masterClass && availability?.isAvailable) {
      navigation.navigate('Booking', { masterClassId: masterClass.id });
    }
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
   * Форматирование длительности
   */
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}ч ${mins}мин`;
  };

  /**
   * Рендер состояния загрузки
   */
  if (isLoading) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#8B4513" />
        <Text style={styles.loadingText}>Загружаем детали занятия...</Text>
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
          title="Не удалось загрузить детали занятия"
          message={error?.error || 'Попробуйте обновить или вернуться назад'}
        />
        <View style={styles.errorActions}>
          <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.retryButtonText}>Повторить попытку</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.retryButton, styles.backButton]} 
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Вернуться назад</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const dateTime = formatDateTime(masterClass.startTime);
  const duration = formatDuration(masterClass.duration);
  const isAvailable = availability?.isAvailable ?? masterClass.availableSlots > 0;
  const availableSlots = availability?.availableSlots ?? masterClass.availableSlots;

  return (
    <ErrorBoundary>
      <SafeAreaView style={styles.container}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#8B4513']}
              tintColor="#8B4513"
            />
          }
        >
          {/* Заголовок и информация о доступности */}
          <View style={styles.header}>
            <View style={styles.titleContainer}>
              <Text style={styles.title}>{masterClass.title}</Text>
              <View style={[
                styles.availabilityBadge,
                isAvailable ? styles.availableBadge : styles.unavailableBadge
              ]}>
                <Text style={styles.availabilityText}>
                  {isAvailable ? `${availableSlots} мест` : 'Нет мест'}
                </Text>
              </View>
            </View>
            
            <Text style={styles.program}>{masterClass.programTitle}</Text>
            <Text style={styles.price}>{masterClass.price.toLocaleString('ru-RU')} ₽</Text>
          </View>

          {/* Дата и время */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Дата и время</Text>
            <View style={styles.datetimeContainer}>
              <View style={styles.datetimeItem}>
                <Text style={styles.datetimeLabel}>Дата</Text>
                <Text style={styles.datetimeValue}>{dateTime.date}</Text>
                <Text style={styles.datetimeSubvalue}>{dateTime.dayOfWeek}</Text>
              </View>
              <View style={styles.datetimeDivider} />
              <View style={styles.datetimeItem}>
                <Text style={styles.datetimeLabel}>Время</Text>
                <Text style={styles.datetimeValue}>{dateTime.time}</Text>
                <Text style={styles.datetimeSubvalue}>{duration}</Text>
              </View>
              <View style={styles.datetimeDivider} />
              <View style={styles.datetimeItem}>
                <Text style={styles.datetimeLabel}>Группа</Text>
                <Text style={styles.datetimeValue}>{masterClass.maxParticipants} чел.</Text>
                <Text style={styles.datetimeSubvalue}>максимум</Text>
              </View>
            </View>
          </View>

          {/* Мастер */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Мастер</Text>
            <View style={styles.masterContainer}>
              {masterClass.master.photoUrl ? (
                <Image 
                  source={{ uri: masterClass.master.photoUrl }} 
                  style={styles.masterPhoto} 
                />
              ) : (
                <View style={styles.masterPhotoPlaceholder}>
                  <Text style={styles.masterPhotoText}>
                    {masterClass.master.name.charAt(0)}
                  </Text>
                </View>
              )}
              <View style={styles.masterInfo}>
                <Text style={styles.masterName}>{masterClass.master.name}</Text>
                <View style={styles.masterRating}>
                  <Text style={styles.ratingStars}>★ {masterClass.master.rating.toFixed(1)}</Text>
                  <Text style={styles.ratingCount}>({masterClass.master.totalRatings} оценок)</Text>
                </View>
                <Text style={styles.masterBio} numberOfLines={3}>
                  {masterClass.master.bio}
                </Text>
              </View>
            </View>
          </View>

          {/* Описание */}
          {masterClass.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Описание</Text>
              <Text style={styles.description}>{masterClass.description}</Text>
            </View>
          )}

          {/* Местоположение */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Местоположение</Text>
            <View style={styles.locationContainer}>
              <Text style={styles.locationStudio}>{masterClass.location.studio}</Text>
              <Text style={styles.locationAddress}>{masterClass.location.address}</Text>
              <Text style={styles.locationRoom}>Зал: {masterClass.location.room}</Text>
            </View>
          </View>

          {/* Включено в стоимость */}
          {masterClass.includes && masterClass.includes.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Включено в стоимость</Text>
              <View style={styles.includesList}>
                {masterClass.includes.map((item, index) => (
                  <View key={index} style={styles.includeItem}>
                    <Text style={styles.includeBullet}>•</Text>
                    <Text style={styles.includeText}>{item}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Требования */}
          {masterClass.requirements && masterClass.requirements.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Требования</Text>
              <View style={styles.requirementsList}>
                {masterClass.requirements.map((item, index) => (
                  <View key={index} style={styles.requirementItem}>
                    <Text style={styles.requirementIcon}>⚠️</Text>
                    <Text style={styles.requirementText}>{item}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Прокат инструментов */}
          {masterClass.rentalOptions && masterClass.rentalOptions.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Прокат инструментов</Text>
              <Text style={styles.rentalInfo}>
                Доступны дополнительные инструменты и материалы
              </Text>
              <View style={styles.rentalOptions}>
                {masterClass.rentalOptions.slice(0, 3).map(option => (
                  <View key={option.id} style={styles.rentalOption}>
                    <Text style={styles.rentalName}>{option.name}</Text>
                    <Text style={styles.rentalPrice}>{option.price} ₽</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Футер с кнопкой бронирования */}
          <View style={styles.footer}>
            <View style={styles.footerInfo}>
              <Text style={styles.footerPrice}>{masterClass.price.toLocaleString('ru-RU')} ₽</Text>
              <Text style={styles.footerSlots}>
                {isAvailable ? `${availableSlots} из ${masterClass.maxParticipants} мест свободно` : 'Мест нет'}
              </Text>
            </View>
            <TouchableOpacity
              style={[
                styles.bookButton,
                !isAvailable && styles.bookButtonDisabled,
              ]}
              onPress={handleBookPress}
              disabled={!isAvailable || isLoadingAvailability}
            >
              {isLoadingAvailability ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.bookButtonText}>
                  {isAvailable ? 'Записаться' : 'Нет свободных мест'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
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
    paddingBottom: 100,
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 12,
  },
  availabilityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    minWidth: 80,
    alignItems: 'center',
  },
  availableBadge: {
    backgroundColor: '#4caf50',
  },
  unavailableBadge: {
    backgroundColor: '#f44336',
  },
  availabilityText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  program: {
    fontSize: 16,
    color: '#666',
    marginBottom: 4,
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#8B4513',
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
    marginBottom: 16,
  },
  datetimeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  datetimeItem: {
    flex: 1,
    alignItems: 'center',
  },
  datetimeLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  datetimeValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  datetimeSubvalue: {
    fontSize: 14,
    color: '#666',
  },
  datetimeDivider: {
    width: 1,
    backgroundColor: '#e0e0e0',
    marginHorizontal: 10,
  },
  masterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  masterPhoto: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  masterPhotoPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#8B4513',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  masterPhotoText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  masterInfo: {
    flex: 1,
  },
  masterName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  masterRating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingStars: {
    fontSize: 16,
    color: '#ff9800',
    fontWeight: '500',
    marginRight: 6,
  },
  ratingCount: {
    fontSize: 14,
    color: '#999',
  },
  masterBio: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  description: {
    fontSize: 16,
    color: '#444',
    lineHeight: 24,
  },
  locationContainer: {
    backgroundColor: '#f8f8f8',
    padding: 16,
    borderRadius: 8,
  },
  locationStudio: {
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
  includesList: {
    marginTop: 8,
  },
  includeItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  includeBullet: {
    fontSize: 16,
    color: '#8B4513',
    marginRight: 8,
    marginTop: 2,
  },
  includeText: {
    fontSize: 16,
    color: '#444',
    flex: 1,
    lineHeight: 22,
  },
  requirementsList: {
    marginTop: 8,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  requirementIcon: {
    marginRight: 10,
    marginTop: 2,
  },
  requirementText: {
    fontSize: 16,
    color: '#444',
    flex: 1,
    lineHeight: 22,
  },
  rentalInfo: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    fontStyle: 'italic',
  },
  rentalOptions: {
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
    overflow: 'hidden',
  },
  rentalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  rentalName: {
    fontSize: 16,
    color: '#333',
  },
  rentalPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8B4513',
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
  footerPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#8B4513',
  },
  footerSlots: {
    fontSize: 14,
    color: '#666',
  },
  bookButton: {
    backgroundColor: '#8B4513',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  bookButtonDisabled: {
    backgroundColor: '#ccc',
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorActions: {
    flexDirection: 'row',
    marginTop: 20,
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#8B4513',
    borderRadius: 8,
    marginHorizontal: 6,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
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

export default MasterClassDetailScreen;