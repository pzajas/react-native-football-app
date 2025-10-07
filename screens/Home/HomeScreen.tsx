import { Button } from '@/components/buttons/PrimaryButton';
import { ThemedText } from '@/components/typography/ThemedText';
import { usePlayersStore } from '@/store/usePlayersStore';
import { getTeamHeaderBg } from '@/utils/ui';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Modal, Platform, Pressable, ScrollView, View } from 'react-native';

export const HomeScreen = () => {
  const router = useRouter();
  const tabBarHeight = useBottomTabBarHeight();
  const bottomInset = Platform.OS === 'ios' ? tabBarHeight : 0;
  const selectedCount = usePlayersStore((s) => s.players.filter((p) => p.active).length);
  const generatedTeams = usePlayersStore((s) => s.generatedTeams);
  const randomizeTeams = usePlayersStore((s) => s.randomizeTeams);
  const movePlayerToTeam = usePlayersStore((s) => s.movePlayerToTeam);
  const [movePlayerId, setMovePlayerId] = useState<string | null>(null);

  const displayRole = (role: string) => {
    switch (role) {
      case 'striker':
        return 'ST';
      case 'defender':
        return 'DF';
      case 'playmaker':
        return 'PM';
      case 'any':
        return 'A';
      default:
        return role;
    }
  };

  const closeMove = () => setMovePlayerId(null);
  const handleMove = (teamId: string) => {
    if (movePlayerId) movePlayerToTeam(movePlayerId, teamId);
    setMovePlayerId(null);
  };

  return (
    <View className="flex-1 px-2 bg-surfaceSecondary dark:bg-surfaceSecondary-dark">
      <View style={{ paddingTop: 6, paddingBottom: bottomInset + 70 }} className="flex-1">
        <View className="flex-1">
          <FlatList
            data={generatedTeams}
            keyExtractor={(t) => t.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => <View className="w-3" />}
            renderItem={({ item, index }) => (
              <View
                className="p-4 w-80 bg-surfacePrimary dark:bg-surfacePrimary-dark"
                style={{ height: '100%' }}
              >
                <View
                  className="items-center px-3 py-2 border border-borderPrimaryDefault"
                  style={{ backgroundColor: getTeamHeaderBg(index) }}
                >
                  <ThemedText weight="medium" color="text" className="text-center">
                    {item.name}
                  </ThemedText>
                </View>
                <ScrollView className="flex-1 mt-3" nestedScrollEnabled>
                  {item.players.map((p) => (
                    <Pressable
                      key={p.id}
                      className="py-1"
                      onLongPress={() =>
                        router.push({ pathname: '/(content)/players/[id]', params: { id: p.id } })
                      }
                    >
                      <Button title={`${p.name} (${displayRole(p.role as any)})`} variant="ghost" />
                    </Pressable>
                  ))}
                </ScrollView>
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

      <View className="absolute right-0 left-0 px-2 pb-2" style={{ bottom: bottomInset }}>
        <Button
          title="Generate Teams"
          disabled={selectedCount <= 1}
          onPress={() => randomizeTeams()}
        />
      </View>
    </View>
  );
};
