import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider } from 'react-native-paper';

// Импорт экранов
import ScheduleScreen from './src/screens/ScheduleScreen';
import MasterClassDetailScreen from './src/screens/MasterClassDetailScreen';
import BookingScreen from './src/screens/BookingScreen';
import MyBookingsScreen from './src/screens/MyBookingsScreen';
import SuccessScreen from './src/screens/SuccessScreen';

// Типы навигации
export type RootStackParamList = {
  Schedule: undefined;
  MasterClassDetail: { masterClassId: string };
  Booking: { masterClassId: string };
  MyBookings: undefined;
  Success: { bookingId: string };
};

const Stack = createStackNavigator<RootStackParamList>();
const queryClient = new QueryClient();

/**
 * Основной компонент приложения
 */
export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider>
        <QueryClientProvider client={queryClient}>
          <NavigationContainer>
            <Stack.Navigator
              initialRouteName="Schedule"
              screenOptions={{
                headerStyle: {
                  backgroundColor: '#8B4513', // Коричневый цвет глины
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                  fontWeight: 'bold',
                },
              }}
            >
              <Stack.Screen
                name="Schedule"
                component={ScheduleScreen}
                options={{ title: 'Расписание мастер-классов' }}
              />
              <Stack.Screen
                name="MasterClassDetail"
                component={MasterClassDetailScreen}
                options={{ title: 'Детали мастер-класса' }}
              />
              <Stack.Screen
                name="Booking"
                component={BookingScreen}
                options={{ title: 'Запись на мастер-класс' }}
              />
              <Stack.Screen
                name="MyBookings"
                component={MyBookingsScreen}
                options={{ title: 'Мои записи' }}
              />
              <Stack.Screen
                name="Success"
                component={SuccessScreen}
                options={{ title: 'Запись подтверждена', headerLeft: () => null }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </QueryClientProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}