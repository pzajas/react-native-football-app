import { ThemedText } from '@/components/typography/ThemedText';
import { usePlayersStore } from '@/store/usePlayersStore';
import { Player } from '@/types/types';
import { Role } from '@/utils/role';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Platform, Pressable, View } from 'react-native';

export const ExploreScreen = () => {
  const router = useRouter();
  const tabBarHeight = useBottomTabBarHeight();
  const bottomInset = Platform.OS === 'ios' ? tabBarHeight : 0;
  const players = usePlayersStore((s) => s.players);
  const playersSortedByName = useMemo(
    () =>
      [...players].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })),
    [players],
  );
  const toggleActive = usePlayersStore((s) => s.toggleActive);
  const toggleRole = usePlayersStore((s) => s.toggleRole);
  const resetToSeed = usePlayersStore((s) => s.resetToSeed);

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      resetToSeed();
    } finally {
      setTimeout(() => setRefreshing(false), 300);
    }
  };

  return (
    <View className="flex-1 px-2 py-2 bg-surfaceSecondary dark:bg-surfaceSecondary-dark">
      <FlatList
        data={playersSortedByName}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View className="h-[6px]" />}
        refreshing={refreshing}
        onRefresh={onRefresh}
        contentContainerStyle={Platform.OS === 'ios' ? undefined : { paddingBottom: 12 }}
        contentInset={Platform.OS === 'ios' ? { bottom: bottomInset } : undefined}
        scrollIndicatorInsets={Platform.OS === 'ios' ? { bottom: bottomInset } : undefined}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View
            className={
              item.active
                ? item.role.code === Role.GK.code
                  ? 'px-0 py-0 bg-surfaceActionPress'
                  : 'px-0 py-0 bg-surfaceAction'
                : 'px-0 py-0 bg-surfacePrimary dark:bg-surfacePrimary-dark'
            }
          >
            <View className="flex-row items-stretch">
              <Pressable
                onPress={() => toggleActive(item.id)}
                onLongPress={() =>
                  router.push({ pathname: '/(content)/players/[id]', params: { id: item.id } })
                }
                className="flex-1 px-4 py-3"
              >
                <ThemedText
                  weight="medium"
                  className={`text-[18px] ${item.active ? 'text-textWhite' : ''}`}
                  color="text"
                >
                  {item.name}
                </ThemedText>
                <ThemedText
                  className={`mt-1 text-fontSizeM ${item.active ? 'text-textWhite' : ''}`}
                  color={item.active ? 'text' : 'icon'}
                >
                  {item.description}
                </ThemedText>
              </Pressable>
              <Pressable
                onPress={() => {
                  if (!item.active) toggleActive(item.id);
                  toggleRole(item.id);
                }}
                className={`w-20 items-center justify-center border-l ${
                  item.active ? 'border-white' : 'border-borderPrimaryDefault'
                }`}
              >
                <ThemedText
                  weight="bold"
                  className={item.active ? 'text-textWhite' : ''}
                  color="text"
                >
                  {item.role.code}
                </ThemedText>
              </Pressable>
            </View>
          </View>
        )}
      />
    </View>
  );
};
