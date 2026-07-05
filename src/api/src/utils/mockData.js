const dayjs = require('dayjs');

/**
 * Mock данные мастеров
 */
const mockMasters = [
  {
    id: 'master-1',
    name: 'Иван Петров',
    bio: 'Опытный гончар с 10-летним стажем. Специализируется на гончарном круге.',
    photoUrl: 'https://example.com/masters/ivan.jpg',
    rating: 4.8,
    totalRatings: 47,
    specialties: ['wheel', 'sculpting']
  },
  {
    id: 'master-2',
    name: 'Мария Сидорова',
    bio: 'Художник-керамист. Проводит мастер-классы по росписи керамики.',
    photoUrl: 'https://example.com/masters/maria.jpg',
    rating: 4.9,
    totalRatings: 32,
    specialties: ['painting', 'beginner']
  },
  {
    id: 'master-3',
    name: 'Алексей Кузнецов',
    bio: 'Мастер по лепке из глины. Учит создавать скульптуры и декоративные изделия.',
    photoUrl: 'https://example.com/masters/alexey.jpg',
    rating: 4.7,
    totalRatings: 28,
    specialties: ['sculpting', 'advanced']
  },
  {
    id: 'master-4',
    name: 'Елена Волкова',
    bio: 'Начинающий мастер с современным подходом. Специализируется на работе с детьми.',
    photoUrl: 'https://example.com/masters/elena.jpg',
    rating: 4.6,
    totalRatings: 15,
    specialties: ['beginner', 'kids']
  }
];

/**
 * Mock данные опций проката
 */
const mockRentalOptions = [
  {
    id: 'rental-1',
    name: 'Инструменты для лепки',
    description: 'Полный набор инструментов для работы с глиной',
    price: 500,
    availableCount: 20,
    category: 'tools'
  },
  {
    id: 'rental-2',
    name: 'Защитный фартук',
    description: 'Водонепроницаемый фартук для защиты одежды',
    price: 300,
    availableCount: 30,
    category: 'clothing'
  },
  {
    id: 'rental-3',
    name: 'Дополнительные материалы',
    description: 'Набор декоративных элементов и глазурей',
    price: 800,
    availableCount: 15,
    category: 'materials'
  },
  {
    id: 'rental-4',
    name: 'Обжиг изделия',
    description: 'Обжиг готового изделия в печи',
    price: 1000,
    availableCount: null, // Без ограничений
    category: 'firing'
  }
];

/**
 * Генерация mock мастер-классов
 */
function generateMockMasterClasses() {
  const masterClasses = [];
  const today = dayjs();
  
  // Программы мастер-классов
  const programs = [
    { id: 'beginner', title: 'Лепка для новичков', duration: 120, maxParticipants: 6, price: 2000 },
    { id: 'wheel', title: 'Гончарный круг', duration: 150, maxParticipants: 10, price: 2500 },
    { id: 'advanced', title: 'Продвинутая лепка', duration: 180, maxParticipants: 8, price: 3000 },
    { id: 'kids', title: 'Детский мастер-класс', duration: 90, maxParticipants: 6, price: 1500 }
  ];
  
  // Временные слоты
  const timeSlots = ['10:00', '13:00', '16:00', '19:00'];
  
  let idCounter = 1;
  
  // Генерируем мастер-классы на 7 дней
  for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
    const currentDate = today.add(dayOffset, 'day');
    
    for (let timeIndex = 0; timeIndex < timeSlots.length; timeIndex++) {
      // Пропускаем некоторые слоты для реалистичности
      if (Math.random() > 0.7) continue;
      
      const program = programs[Math.floor(Math.random() * programs.length)];
      const master = mockMasters[Math.floor(Math.random() * mockMasters.length)];
      
      // Проверяем что мастер специализируется на этой программе
      if (!master.specialties.includes(program.id)) continue;
      
      const startTime = currentDate.format(`YYYY-MM-DDT${timeSlots[timeIndex]}:00`);
      
      // Генерируем случайное количество свободных мест
      const availableSlots = Math.floor(Math.random() * (program.maxParticipants - 1)) + 1;
      
      masterClasses.push({
        id: `mc-${idCounter++}`,
        title: program.title,
        description: `Увлекательный мастер-класс по ${program.title.toLowerCase()}. Подходит для ${program.id === 'kids' ? 'детей от 7 лет' : 'всех желающих'}.`,
        program: program.id,
        programTitle: program.title,
        startTime,
        duration: program.duration,
        endTime: dayjs(startTime).add(program.duration, 'minute').toISOString(),
        master,
        maxParticipants: program.maxParticipants,
        availableSlots,
        price: program.price,
        location: {
          address: 'ул. Гончарная, д. 15, Москва',
          studio: 'Студия "Глина"',
          room: 'Основной зал'
        },
        requirements: [
          'Сменная одежда (можно испачкаться)',
          'Хорошее настроение',
          program.id === 'kids' ? 'Возраст от 7 лет' : 'Возраст от 14 лет'
        ],
        includes: [
          'Вся необходимая глина',
          'Инструкция от мастера',
          'Чай/кофе во время перерыва',
          'Фотосессия с готовым изделием'
        ],
        rentalOptions: mockRentalOptions.map(ro => ({
          id: ro.id,
          name: ro.name,
          price: ro.price,
          availableCount: ro.availableCount
        })),
        status: 'scheduled',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }
  }
  
  return masterClasses;
}

// Генерируем mock данные
const mockMasterClasses = generateMockMasterClasses();

/**
 * Mock данные пользователей (для тестирования)
 */
const mockUsers = [
  {
    id: 'user-1',
    email: 'test@example.com',
    phone: '+79161234567',
    name: 'Тестовый Пользователь',
    avatarUrl: 'https://example.com/avatars/user1.jpg',
    loyaltyPoints: 150,
    totalVisits: 5,
    createdAt: new Date().toISOString()
  }
];

/**
 * Mock данные бронирований
 */
const mockBookings = [
  {
    id: 'booking-1',
    userId: 'user-1',
    masterClassId: 'mc-1',
    status: 'confirmed',
    bookedAt: new Date().toISOString(),
    rentalOptions: [
      { id: 'rental-1', quantity: 1, price: 500 },
      { id: 'rental-2', quantity: 1, price: 300 }
    ],
    totalPrice: 2800, // 2000 + 500 + 300
    notes: 'Предпочитаю место у окна',
    createdAt: new Date().toISOString()
  }
];

module.exports = {
  mockMasters,
  mockRentalOptions,
  mockMasterClasses,
  mockUsers,
  mockBookings
};