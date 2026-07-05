import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import dayjs from 'dayjs';
import { MasterClass } from '../types';

interface MasterClassCardProps {
  masterClass: MasterClass;
  onPress: () => void;
}

/**
 * Компонент карточки мастер-класса
 */
const MasterClassCard: React.FC<MasterClassCardProps> = ({ masterClass, onPress }) => {
  const { title, startTime, duration, master, availableSlots, maxParticipants, price } = masterClass;

  // Форматирование времени
  const formattedTime = dayjs(startTime).format('HH:mm');
  const formattedDuration = `${Math.floor(duration / 60)}ч ${duration % 60}мин`;

  // Определение цвета для доступности
  const getAvailabilityColor = () => {
    if (availableSlots === 0) return '#f44336'; // Красный - нет мест
    if (availableSlots <= 2) return '#ff9800'; // Оранжевый - мало мест
    return '#4caf50'; // Зеленый - много мест
  };

  // Определение текста доступности
  const getAvailabilityText = () => {
    if (availableSlots === 0) return 'Нет мест';
    if (availableSlots === 1) return '1 место';
    if (availableSlots <= 4) return `${availableSlots} места`;
    return `${availableSlots} мест`;
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.cardHeader}>
        <View style={styles.timeContainer}>
          <Text style={styles.time}>{formattedTime}</Text>
          <Text style={styles.duration}>{formattedDuration}</Text>
        </View>
        
        <View style={[styles.availabilityBadge, { backgroundColor: getAvailabilityColor() }]}>
          <Text style={styles.availabilityText}>{getAvailabilityText()}</Text>
        </View>
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {title}
      </Text>

      <View style={styles.masterContainer}>
        {master.photoUrl ? (
          <Image source={{ uri: master.photoUrl }} style={styles.masterPhoto} />
        ) : (
          <View style={[styles.masterPhoto, styles.masterPhotoPlaceholder]}>
            <Text style={styles.masterPhotoText}>
              {master.name.charAt(0)}
            </Text>
          </View>
        )}
        <View style={styles.masterInfo}>
          <Text style={styles.masterName}>{master.name}</Text>
          <View style={styles.ratingContainer}>
            <Text style={styles.rating}>★ {master.rating.toFixed(1)}</Text>
            <Text style={styles.ratingCount}>({master.totalRatings})</Text>
          </View>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.price}>{price.toLocaleString('ru-RU')} ₽</Text>
        <Text style={styles.slotInfo}>
          {maxParticipants} мест в группе
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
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
  timeContainer: {
    flex: 1,
  },
  time: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  duration: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  availabilityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    minWidth: 80,
    alignItems: 'center',
  },
  availabilityText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    lineHeight: 24,
  },
  masterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  masterPhoto: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  masterPhotoPlaceholder: {
    backgroundColor: '#8B4513',
    justifyContent: 'center',
    alignItems: 'center',
  },
  masterPhotoText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  masterInfo: {
    flex: 1,
  },
  masterName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontSize: 14,
    color: '#ff9800',
    fontWeight: '500',
    marginRight: 4,
  },
  ratingCount: {
    fontSize: 12,
    color: '#999',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  price: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#8B4513',
  },
  slotInfo: {
    fontSize: 14,
    color: '#666',
  },
});

export default MasterClassCard;