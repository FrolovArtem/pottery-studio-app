import React, { useState } from 'react';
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

type ScheduleScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Schedule'>;

// Устанавливаем русскую локаль для dayjs
dayjs.locale('ru');

/**
 * Экран расписания мастер-классов
 */
const ScheduleScreen: React.FC = () => {
  const navigation = useNavigation<ScheduleScreenNavigationProp>();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | undefined>();

  // Запрос для получения расписания
  const {
    data: scheduleData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<ScheduleResponse>({
    queryKey: ['schedule', selectedDate],
    queryFn: () => apiService.getSchedule({ date: selectedDate }),
    staleTime: 5 * 60 * 1000, // 5 минут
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
      <Text style={styles.title}>Расписание мастер-классов</Text>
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
          icon="😕"
          title="Не удалось загрузить расписание"
          message={error?.error || 'Попробуйте обновить'}
        />
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryButtonText}>Повторить попытку</Text>
        </TouchableOpacity>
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
          icon="📅"
          title="Пока нет доступных занятий"
          message="Следите за обновлениями расписания"
        />
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryButtonText}>Обновить</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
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
          />
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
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