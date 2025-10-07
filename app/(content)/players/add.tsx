import { Button } from '@/components/buttons/PrimaryButton';
import { ThemedText } from '@/components/typography/ThemedText';
import { usePlayersStore } from '@/store/usePlayersStore';
import type { Player, PlayerRole } from '@/types/types';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const RATINGS: ('S' | 'A' | 'B' | 'C' | 'D')[] = ['S', 'A', 'B', 'C', 'D'];
const ROLES: PlayerRole[] = ['A', 'GK', 'ST', 'DF', 'PM'];

export default function AddPlayerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const addPlayer = usePlayersStore((s) => s.addPlayer);
  const [name, setName] = useState('');
  const [rating, setRating] = useState<'S' | 'A' | 'B' | 'C' | 'D'>('A');
  const [description, setDescription] = useState('');
  const [role, setRole] = useState<PlayerRole>('A');

  const handleCancel = () => {
    router.back();
  };

  const cycleRating = () => {
    const idx = RATINGS.indexOf(rating);
    const next = RATINGS[(idx + 1) % RATINGS.length];
    setRating(next);
  };

  const cycleRole = () => {
    const idx = ROLES.indexOf(role);
    const next = ROLES[(idx + 1) % ROLES.length];
    setRole(next);
  };

  const mapRole = (r: PlayerRole): Player['role'] => r;

  const isValid = name.trim().length > 0 && description.trim().length > 0;

  const handleSave = () => {
    if (!isValid) return;
    addPlayer({ name, rating, description, role: mapRole(role), active: false });
    router.back();
  };

  return (
    <View className="flex-1 px-2 py-2 bg-surfaceSecondary dark:bg-surfaceSecondary-dark">
      <View className="mb-4">
        <View className="flex-row gap-3 items-stretch">
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Name"
            className="flex-1 px-4 py-0 h-16 border bg-surfacePrimary dark:bg-surfacePrimary-dark text-textPrimary dark:text-textPrimary-dark border-borderPrimaryDefault"
            placeholderTextColor="#9BA1A6"
          />
          <Pressable
            onPress={cycleRole}
            className="justify-center items-center w-16 h-16 border bg-surfacePrimary dark:bg-surfacePrimary-dark border-borderPrimaryDefault"
            accessibilityRole="button"
            accessibilityLabel="Toggle role"
          >
            <ThemedText color="text">{role}</ThemedText>
          </Pressable>
          <Pressable
            onPress={cycleRating}
            className="justify-center items-center w-16 h-16 border bg-surfacePrimary dark:bg-surfacePrimary-dark border-borderPrimaryDefault"
            accessibilityRole="button"
            accessibilityLabel="Toggle rating"
          >
            <ThemedText color="text">{rating}</ThemedText>
          </Pressable>
        </View>
      </View>

      <View className="mb-4">
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Description"
          className="px-4 py-0 h-16 border bg-surfacePrimary dark:bg-surfacePrimary-dark text-textPrimary dark:text-textPrimary-dark border-borderPrimaryDefault"
          placeholderTextColor="#9BA1A6"
        />
      </View>

      <View className="absolute right-0 left-0 px-2" style={{ bottom: insets.bottom + 16 }}>
        <View className="flex-row gap-3">
          <Button title="Cancel" variant="secondary" onPress={handleCancel} className="flex-1" />
          <Button title="Save" onPress={handleSave} className="flex-1" disabled={!isValid} />
        </View>
      </View>
    </View>
  );
}
