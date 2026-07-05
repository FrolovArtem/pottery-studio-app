import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import dayjs from 'dayjs';

interface ScheduleFilterProps {
  selectedDate?: string;
  onDateChange: (date?: string) => void;
}

/**
 * Компонент фильтрации расписания по датам
 */
const ScheduleFilter: React.FC<ScheduleFilterProps> = ({ selectedDate, onDateChange }) => {
  // Генерация дат на 7 дней вперед
  const dates = Array.from({ length: 7 }, (_, i) => {
    const date = dayjs().add(i, 'day');
    return {
      date: date.format('YYYY-MM-DD'),
      dayOfWeek: date.format('dd'),
      dayOfMonth: date.format('D'),
      isToday: i === 0,
    };
  });

  /**
   * Обработчик выбора даты
   */
  const handleDateSelect = (date: string) => {
    if (selectedDate === date) {
      // Снимаем выбор если дата уже выбрана
      onDateChange(undefined);
    } else {
      onDateChange(date);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Опция "Все даты" */}
        <TouchableOpacity
          style={[
            styles.dateButton,
            !selectedDate && styles.dateButtonSelected,
          ]}
          onPress={() => onDateChange(undefined)}
        >
          <Text
            style={[
              styles.dateButtonText,
              !selectedDate && styles.dateButtonTextSelected,
            ]}
          >
            Все
          </Text>
        </TouchableOpacity>

        {/* Даты */}
        {dates.map((dateInfo) => (
          <TouchableOpacity
            key={dateInfo.date}
            style={[
              styles.dateButton,
              selectedDate === dateInfo.date && styles.dateButtonSelected,
              dateInfo.isToday && styles.todayButton,
            ]}
            onPress={() => handleDateSelect(dateInfo.date)}
          >
            <Text
              style={[
                styles.dayOfWeek,
                selectedDate === dateInfo.date && styles.dayOfWeekSelected,
              ]}
            >
              {dateInfo.dayOfWeek}
            </Text>
            <Text
              style={[
                styles.dayOfMonth,
                selectedDate === dateInfo.date && styles.dayOfMonthSelected,
                dateInfo.isToday && styles.todayText,
              ]}
            >
              {dateInfo.dayOfMonth}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
  },
  scrollContent: {
    paddingRight: 16,
  },
  dateButton: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginRight: 8,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    minWidth: 60,
  },
  dateButtonSelected: {
    backgroundColor: '#8B4513',
    borderColor: '#8B4513',
  },
  todayButton: {
    borderColor: '#ff9800',
    borderWidth: 2,
  },
  dateButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  dateButtonTextSelected: {
    color: '#fff',
  },
  dayOfWeek: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  dayOfWeekSelected: {
    color: '#fff',
  },
  dayOfMonth: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  dayOfMonthSelected: {
    color: '#fff',
  },
  todayText: {
    color: '#ff9800',
  },
});

export default ScheduleFilter;