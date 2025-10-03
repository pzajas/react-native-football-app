import { Button } from '@/components/buttons/PrimaryButton';
import { ThemedText } from '@/components/typography/ThemedText';
import { usePlayersStore } from '@/store/usePlayersStore';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useState } from 'react';
import { FlatList, Modal, Platform, Pressable, View } from 'react-native';

export const HomeScreen = () => {
  const tabBarHeight = useBottomTabBarHeight();
  const bottomInset = Platform.OS === 'ios' ? tabBarHeight : 0;
  const selectedCount = usePlayersStore((s) => s.players.filter((p) => p.active).length);
  const generatedTeams = usePlayersStore((s) => s.generatedTeams);
  const randomizeTeams = usePlayersStore((s) => s.randomizeTeams);
  const movePlayerToTeam = usePlayersStore((s) => s.movePlayerToTeam);
  // const [query, setQuery] = useState('');
  const [movePlayerId, setMovePlayerId] = useState<string | null>(null);

  const openMove = (playerId: string) => setMovePlayerId(playerId);
  const closeMove = () => setMovePlayerId(null);
  const handleMove = (teamId: string) => {
    if (movePlayerId) movePlayerToTeam(movePlayerId, teamId);
    setMovePlayerId(null);
  };

  return (
    <View className="flex-1 px-5 bg-surfaceSecondary dark:bg-surfaceSecondary-dark">
      <View className="absolute top-0 right-0 left-0 z-10 px-5 py-2 bg-surfaceSecondary dark:bg-surfaceSecondary-dark">
        <Button title={`Selected Players (${selectedCount})`} variant="secondary" />
      </View>

      <View style={{ paddingTop: 64, paddingBottom: bottomInset + 80 }} className="flex-1">
        <View className="flex-1">
          <FlatList
            data={generatedTeams}
            keyExtractor={(t) => t.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            ItemSeparatorComponent={() => <View className="w-3" />}
            renderItem={({ item }) => (
              <View className="p-4 w-80 bg-surfacePrimary dark:bg-surfacePrimary-dark">
                <View className="items-center px-3 py-2 border border-borderPrimaryDefault">
                  <ThemedText weight="medium" color="text" className="text-center">
                    {item.name}
                  </ThemedText>
                </View>
                <View className="mt-3">
                  {item.players.map((p) => (
                    <Pressable key={p.id} className="py-1" onLongPress={() => openMove(p.id)}>
                      <Button title={p.name} variant="ghost" />
                    </Pressable>
                  ))}
                </View>
              </View>
            )}
          />
        </View>
      </View>

      <Modal visible={!!movePlayerId} transparent animationType="fade" onRequestClose={closeMove}>
        <View className="flex-1 justify-center items-center px-8 bg-black/40">
          <View className="p-5 w-full bg-surfacePrimary dark:bg-surfacePrimary-dark">
            <ThemedText weight="bold" className="text-[18px] mb-3" color="text">
              Move to team
            </ThemedText>
            <View className="gap-2">
              {generatedTeams.map((t) => (
                <Button key={t.id} title={t.name} onPress={() => handleMove(t.id)} />
              ))}
            </View>
            <View className="flex-row gap-3 mt-4">
              <Button title="Cancel" variant="secondary" className="flex-1" onPress={closeMove} />
            </View>
          </View>
        </View>
      </Modal>

      <View className="absolute right-0 left-0 px-5 pb-5" style={{ bottom: bottomInset }}>
        <Button title="Randomize Teams" disabled={false} onPress={() => randomizeTeams()} />
      </View>
    </View>
  );
};
