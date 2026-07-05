import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import dayjs from 'dayjs';
import 'dayjs/locale/ru';

import { RootStackParamList } from '../../App';
import apiService from '../services/api';
import { ScheduleDay, MasterClass, ScheduleResponse } from '../types';
import MasterClassCard from '../components/MasterClassCard';
import EmptyState from '../components/EmptyState';
import ScheduleFilter from '../components/ScheduleFilter';
import AdvancedFilters from '../components/AdvancedFilters';
import ErrorBoundary from '../components/ErrorBoundary';

type ScheduleScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Schedule'>;

// Устанавливаем русскую локаль для dayjs
dayjs.locale('ru');

// Mock данные для фильтров (в реальном приложении будут загружаться с API)
const MOCK_PROGRAMS = [
  { id: 'beginner', label: 'Для новичков', description: 'Лепка для начинающих' },
  { id: 'wheel', label: 'Гончарный круг', description: 'Работа на гончарном круге' },
  { id: 'advanced', label: 'Продвинутый', description: 'Сложные техники лепки' },
  { id: 'kids', label: 'Детский', description: 'Для детей от 7 лет' },
];

const MOCK_MASTERS = [
  { id: 'master-1', label: 'Иван Петров', rating: 4.8 },
  { id: 'master-2', label: 'Мария Сидорова', rating: 4.9 },
  { id: 'master-3', label: 'Алексей Кузнецов', rating: 4.7 },
  { id: 'master-4', label: 'Елена Волкова', rating: 4.6 },
];

/**
 * Экран расписания мастер-классов
 */
const ScheduleScreen: React.FC = () => {
  const navigation = useNavigation<ScheduleScreenNavigationProp>();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | undefined>();
  const [selectedProgram, setSelectedProgram] = useState<string | undefined>();
  const [selectedMaster, setSelectedMaster] = useState<string | undefined>();

  // Запрос для получения расписания
  const {
    data: scheduleData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<ScheduleResponse>({
    queryKey: ['schedule', selectedDate, selectedProgram, selectedMaster],
    queryFn: () => apiService.getSchedule({ 
      date: selectedDate,
      program: selectedProgram,
      master: selectedMaster 
    }),
    staleTime: 5 * 60 * 1000, // 5 минут
    retry: 2,
    retryDelay: 1000,
  });

  /**
   * Обработчик обновления данных
   */
  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  /**
   * Обработчик выбора мастер-класса
   */
  const handleMasterClassPress = (masterClass: MasterClass) => {
    navigation.navigate('MasterClassDetail', { masterClassId: masterClass.id });
  };

  /**
   * Обработчик изменения фильтра даты
   */
  const handleDateFilterChange = (date: string | undefined) => {
    setSelectedDate(date);
  };

  /**
   * Обработчик изменения фильтра программы
   */
  const handleProgramChange = (programId?: string) => {
    setSelectedProgram(programId);
  };

  /**
   * Обработчик изменения фильтра мастера
   */
  const handleMasterChange = (masterId?: string) => {
    setSelectedMaster(masterId);
  };

  /**
   * Статистика по расписанию
   */
  const scheduleStats = useMemo(() => {
    if (!scheduleData) return null;
    
    const totalMasterClasses = scheduleData.totalMasterClasses || 0;
    const totalAvailableSlots = scheduleData.days.reduce((total, day) => {
      return total + day.masterClasses.reduce((dayTotal, mc) => dayTotal + mc.availableSlots, 0);
    }, 0);
    
    return {
      totalMasterClasses,
      totalAvailableSlots,
      daysCount: scheduleData.days.length,
    };
  }, [scheduleData]);

  /**
   * Рендер дня с мастер-классами
   */
  const renderDay = ({ item }: { item: ScheduleDay }) => (
    <View style={styles.dayContainer}>
      <View style={styles.dayHeader}>
        <Text style={styles.dayDate}>
          {dayjs(item.date).format('D MMMM')}
        </Text>
        <Text style={styles.dayOfWeek}>
          {dayjs(item.date).format('dddd')}
        </Text>
        <Text style={styles.dayCount}>
          {item.masterClasses.length} занятий
        </Text>
      </View>
      
      {item.masterClasses.map((masterClass) => (
        <MasterClassCard
          key={masterClass.id}
          masterClass={masterClass}
          onPress={() => handleMasterClassPress(masterClass)}
        />
      ))}
    </View>
  );

  /**
   * Рендер заголовка списка
   */
  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <Text style={styles.title}>Расписание мастер-классов</Text>
        {scheduleStats && (
          <View style={styles.stats}>
            <Text style={styles.statText}>
              {scheduleStats.totalMasterClasses} занятий
            </Text>
            <Text style={styles.statText}>
              {scheduleStats.totalAvailableSlots} мест
            </Text>
          </View>
        )}
      </View>
      
      <Text style={styles.subtitle}>
        {scheduleData?.dateRange 
          ? `С ${dayjs(scheduleData.dateRange.start).format('D MMM')} по ${dayjs(scheduleData.dateRange.end).format('D MMM')}`
          : 'Загрузка...'
        }
      </Text>
      
      <ScheduleFilter
        selectedDate={selectedDate}
        onDateChange={handleDateFilterChange}
      />

      <AdvancedFilters
        programs={MOCK_PROGRAMS}
        masters={MOCK_MASTERS}
        selectedProgram={selectedProgram}
        selectedMaster={selectedMaster}
        onProgramChange={handleProgramChange}
        onMasterChange={handleMasterChange}
      />
    </View>
  );

  /**
   * Рендер состояния загрузки
   */
  if (isLoading && !refreshing) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#8B4513" />
        <Text style={styles.loadingText}>Загружаем расписание...</Text>
        <Text style={styles.loadingSubtext}>Это может занять несколько секунд</Text>
      </SafeAreaView>
    );
  }

  /**
   * Рендер состояния ошибки
   */
  if (isError) {
    const errorMessage = error?.error || 'Не удалось загрузить расписание';
    const errorDetails = error?.details?.[0] || 'Проверьте подключение к интернету';
    
    return (
      <SafeAreaView style={styles.centerContainer}>
        <EmptyState
          icon="📡"
          title={errorMessage}
          message={errorDetails}
        />
        <View style={styles.errorActions}>
          <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.retryButtonText}>Повторить попытку</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.retryButton, styles.clearFiltersButton]} 
            onPress={() => {
              setSelectedDate(undefined);
              setSelectedProgram(undefined);
              setSelectedMaster(undefined);
              refetch();
            }}
          >
            <Text style={styles.clearFiltersButtonText}>Сбросить фильтры</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  /**
   * Рендер пустого состояния
   */
  if (!scheduleData?.days?.length) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <EmptyState
          icon="🔍"
          title="Нет подходящих занятий"
          message="Попробуйте изменить фильтры или выберите другую дату"
        />
        <View style={styles.errorActions}>
          <TouchableOpacity 
            style={[styles.retryButton, styles.clearFiltersButton]} 
            onPress={() => {
              setSelectedDate(undefined);
              setSelectedProgram(undefined);
              setSelectedMaster(undefined);
              refetch();
            }}
          >
            <Text style={styles.clearFiltersButtonText}>Сбросить все фильтры</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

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
  listContent: {
    paddingBottom: 20,
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  dayContainer: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  dayDate: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  dayOfWeek: {
    fontSize: 14,
    color: '#666',
    textTransform: 'capitalize',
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
});

export default ScheduleScreen;
  return (
    <ErrorBoundary>
      <SafeAreaView style={styles.container}>
        <FlatList
          data={scheduleData.days}
          renderItem={renderDay}
          keyExtractor={(item) => item.date}
          ListHeaderComponent={renderHeader}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#8B4513']}
              tintColor="#8B4513"
              title="Обновление расписания..."
              titleColor="#8B4513"
            />
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={() => (
            <View style={styles.footer}>
              <Text style={styles.footerText}>
                Показано {scheduleData.days.length} дней и {scheduleData.totalMasterClasses} занятий
              </Text>
              <Text style={styles.footerUpdated}>
                Обновлено: {dayjs(scheduleData.lastUpdated).format('DD.MM.YYYY HH:mm')}
              </Text>
            </View>
          )}
        />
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
  listContent: {
    paddingBottom: 20,
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  stats: {
    alignItems: 'flex-end',
  },
  statText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  dayContainer: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  dayDate: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  dayOfWeek: {
    fontSize: 14,
    color: '#666',
    textTransform: 'capitalize',
    marginHorizontal: 12,
  },
  dayCount: {
    fontSize: 12,
    color: '#8B4513',
    fontWeight: '600',
    backgroundColor: '#f5e8d9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    marginBottom: 4,
  },
  loadingSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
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
  clearFiltersButton: {
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  clearFiltersButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  footerUpdated: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
});

export default ScheduleScreen;