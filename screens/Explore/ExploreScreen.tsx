import { FloatingButton } from '@/components/buttons/FloatingButton';
import { Button } from '@/components/buttons/PrimaryButton';
import { ThemedText } from '@/components/typography/ThemedText';
import { usePlayersStore } from '@/store/usePlayersStore';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Modal, Platform, Pressable, View } from 'react-native';

export const ExploreScreen = () => {
  const tabBarHeight = useBottomTabBarHeight();
  const bottomInset = Platform.OS === 'ios' ? tabBarHeight : 0;
  const router = useRouter();
  const players = usePlayersStore((s) => s.players);
  const removePlayer = usePlayersStore((s) => s.removePlayer);
  const toggleActive = usePlayersStore((s) => s.toggleActive);

  const [confirmId, setConfirmId] = useState<string | null>(null);

  const goToAddPlayer = () => {
    router.push('/(content)/players/add');
  };

  const openConfirm = (id: string) => setConfirmId(id);
  const closeConfirm = () => setConfirmId(null);
  const confirmRemove = () => {
    if (confirmId) removePlayer(confirmId);
    setConfirmId(null);
  };

  return (
    <View className="flex-1 px-5 py-5 bg-surfaceSecondary dark:bg-surfaceSecondary-dark">
      <ThemedText weight="bold" className="text-[22px] mb-4" color="text">
        Players
      </ThemedText>
      <FlatList
        data={players}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View className="h-[12px]" />}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => toggleActive(item.id)}
            onLongPress={() => openConfirm(item.id)}
            className={
              item.active
                ? 'px-4 py-3 bg-surfaceAction'
                : 'px-4 py-3 bg-surfacePrimary dark:bg-surfacePrimary-dark'
            }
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
        )}
      />

      <Modal visible={!!confirmId} transparent animationType="fade" onRequestClose={closeConfirm}>
        <View className="flex-1 items-center justify-center bg-black/40 px-8">
          <View className="w-full bg-surfacePrimary dark:bg-surfacePrimary-dark p-5">
            <ThemedText weight="bold" className="text-[18px] mb-3" color="text">
              Remove this player?
            </ThemedText>
            <View className="flex-row gap-3 mt-2">
              <Button title="No" variant="secondary" className="flex-1" onPress={closeConfirm} />
              <Button title="Yes" className="flex-1" onPress={confirmRemove} />
            </View>
          </View>
        </View>
      </Modal>

      <View className="absolute right-5 bottom-5 z-10" style={{ bottom: bottomInset + 16 }}>
        <FloatingButton onPress={goToAddPlayer} />
      </View>
    </View>
  );
};
