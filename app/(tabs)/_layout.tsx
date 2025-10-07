import { AppHeader } from '@/components/headers/AppHeader';
import { Colors } from '@/constants/color';
import { useColorScheme } from '@/hooks/useColorScheme';
import { usePlayersStore } from '@/store/usePlayersStore';
import { Octicons } from '@expo/vector-icons';
import { HeaderBackButton } from '@react-navigation/elements';
import { Tabs, useRouter } from 'expo-router';
import { Platform } from 'react-native';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const selectedCount = usePlayersStore((s) => s.players.filter((p) => p.active).length);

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
        header: ({ options }) => {
          const state = navigation.getState?.();
          const currentRouteName = state?.routes?.[state.index]?.name;
          const showAdd = currentRouteName === 'explore';
          const isHome = currentRouteName === 'index';
          const isPlayers = currentRouteName === 'explore';
          return (
            <AppHeader
              title={
                isHome
                  ? ''
                  : isPlayers
                    ? `${(options?.title as string) || ''} (${selectedCount})`
                    : (options?.title as string) || ''
              }
              showBackButton={navigation.canGoBack()}
              onPressBack={() => navigation.goBack()}
              onPressRightSecondary={
                showAdd ? () => router.push('/(content)/players/add') : undefined
              }
              onPressRight={isHome ? () => router.push('/(content)/config') : undefined}
            />
          );
        },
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
