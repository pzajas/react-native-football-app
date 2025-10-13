import { Button } from '@/components/buttons/PrimaryButton';
import { ThemedText } from '@/components/typography/ThemedText';
import { usePlayersStore } from '@/store/usePlayersStore';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ConfigScreen() {
  const router = useRouter();
  const numTeams = usePlayersStore((s) => s.numTeams);
  const setNumTeams = usePlayersStore((s) => s.setNumTeams);
  const [teams, setTeams] = useState(numTeams);
  const insets = useSafeAreaInsets();

  const dec = () => setTeams((n) => Math.max(2, n - 1));
  const inc = () => setTeams((n) => Math.min(10, n + 1));

  const apply = () => {
    setNumTeams(teams);
    router.push('/(tabs)/players');
  };

  return (
    <View className="flex-1 px-2 py-5 bg-surfaceSecondary dark:bg-surfaceSecondary-dark">
      <View className="flex-row justify-between items-center">
        <ThemedText weight="bold" className="text-[20px]" color="text">
          Teams
        </ThemedText>
        <View className="flex-row items-center">
          <Pressable
            onPress={dec}
            className="px-4 py-2 border shrink-0 bg-surfacePrimary dark:bg-surfacePrimary-dark border-borderPrimaryDefault"
          >
            <ThemedText color="text">-</ThemedText>
          </Pressable>
          <ThemedText
            weight="bold"
            className="mx-3 w-12 text-center text-[20px] shrink-0"
            color="text"
          >
            {teams}
          </ThemedText>
          <Pressable
            onPress={inc}
            className="px-4 py-2 border shrink-0 bg-surfacePrimary dark:bg-surfacePrimary-dark border-borderPrimaryDefault"
          >
            <ThemedText color="text">+</ThemedText>
          </Pressable>
        </View>
      </View>

      <View className="absolute right-0 left-0 px-2" style={{ bottom: insets.bottom + 16 }}>
        <Button title="Apply" onPress={apply} />
      </View>
    </View>
  );
}
