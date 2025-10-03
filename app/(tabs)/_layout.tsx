import { AppHeader } from '@/components/headers/AppHeader';
import { Colors } from '@/constants/color';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Octicons } from '@expo/vector-icons';
import { HeaderBackButton } from '@react-navigation/elements';
import { Tabs, useRouter } from 'expo-router';
import { Platform } from 'react-native';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();

  return (
    <Tabs
      screenOptions={({ navigation }) => ({
        tabBarActiveTintColor: colorScheme === 'dark' ? '#ED3535' : '#DB0011',
        headerShown: true,
        headerLeft: (props) =>
          navigation.canGoBack() ? (
            <HeaderBackButton {...props} onPress={() => navigation.goBack()} />
          ) : undefined,
        headerTitleAlign: 'left',
        headerShadowVisible: false,
        headerTintColor: Colors[colorScheme ?? 'light'].text,
        headerStyle: { backgroundColor: Colors[colorScheme ?? 'light'].background },
        headerTitleStyle: {
          fontSize: 22,
          fontWeight: '700',
          color: Colors[colorScheme ?? 'light'].text,
        },
        header: ({ options }) => (
          <AppHeader
            title={
              navigation.getState()?.routeNames[navigation.getState().index] === 'index'
                ? ''
                : (options?.title as string) || ''
            }
            showBackButton={navigation.canGoBack()}
            onPressBack={() => navigation.goBack()}
            onPressRight={() => router.push('/(content)/config')}
          />
        ),
        tabBarStyle: Platform.select({
          ios: {
            position: 'absolute',
          },
          default: {},
        }),
      })}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '',
          tabBarLabel: 'Teams',
          tabBarIcon: ({ color, size, focused }) => (
            <Octicons name={focused ? 'people' : 'people'} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Players',
          tabBarIcon: ({ color, size, focused }) => (
            <Octicons name={focused ? 'person' : 'person'} size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
