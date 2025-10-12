import { AppHeader } from '@/components/headers/AppHeader';
import { Colors } from '@/constants/color';
import { useColorScheme } from '@/hooks/useColorScheme';
import { usePlayersStore } from '@/store/usePlayersStore';
import { Octicons } from '@expo/vector-icons';
import { HeaderBackButton } from '@react-navigation/elements';
import { Tabs, useRouter } from 'expo-router';
import { Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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
          const isTeamsScreen = currentRouteName === 'teams';
          return isTeamsScreen ? (
            <SafeAreaView
              edges={['top']}
              className="bg-surfacePrimary dark:bg-surfacePrimary-dark"
            ></SafeAreaView>
          ) : (
            <AppHeader
              title={`${(options?.title as string) || ''} (${selectedCount})`}
              showBackButton={navigation.canGoBack()}
              onPressBack={() => navigation.goBack()}
              onPressRightSecondary={() => router.push('/(content)/players/add')}
              onPressRight={() => router.push('/(content)/config')}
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
        name="teams"
        options={{
          title: '',
          tabBarLabel: 'Teams',
          tabBarIcon: ({ color, size, focused }) => (
            <Octicons name={focused ? 'people' : 'people'} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="players"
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
