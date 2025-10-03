import { Button } from '@/components/buttons/PrimaryButton';
import { ThemedText } from '@/components/typography/ThemedText';
import { usePlayersStore } from '@/store/usePlayersStore';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const RATINGS: ('S' | 'A' | 'B' | 'C')[] = ['S', 'A', 'B', 'C'];

export default function AddPlayerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const addPlayer = usePlayersStore((s) => s.addPlayer);
  const [name, setName] = useState('');
  const [rating, setRating] = useState<'S' | 'A' | 'B' | 'C'>('A');
  const [description, setDescription] = useState('');

  const handleCancel = () => {
    router.back();
  };

  const handleSave = () => {
    if (!isValid) return;
    addPlayer({ name, rating, description });
    router.back();
  };

  const cycleRating = () => {
    const idx = RATINGS.indexOf(rating);
    const next = RATINGS[(idx + 1) % RATINGS.length];
    setRating(next);
  };

  const isValid = name.trim().length > 0 && description.trim().length > 0;

  return (
    <View className="flex-1 px-5 py-5 bg-surfaceSecondary dark:bg-surfaceSecondary-dark">
      <View className="mb-4">
        <View className="flex-row gap-3 items-stretch">
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Name"
            className="flex-1 px-4 h-16 py-0 bg-surfacePrimary dark:bg-surfacePrimary-dark text-textPrimary dark:text-textPrimary-dark border border-borderPrimaryDefault"
            placeholderTextColor="#9BA1A6"
          />
          <Pressable
            onPress={cycleRating}
            className="px-4 h-16 items-center justify-center bg-surfacePrimary dark:bg-surfacePrimary-dark border border-borderPrimaryDefault"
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
          className="px-4 h-16 py-0 bg-surfacePrimary dark:bg-surfacePrimary-dark text-textPrimary dark:text-textPrimary-dark border border-borderPrimaryDefault"
          placeholderTextColor="#9BA1A6"
        />
      </View>

      <View className="absolute left-0 right-0 px-5" style={{ bottom: insets.bottom + 16 }}>
        <View className="flex-row gap-3">
          <Button title="Cancel" variant="secondary" onPress={handleCancel} className="flex-1" />
          <Button title="Save" onPress={handleSave} className="flex-1" disabled={!isValid} />
        </View>
      </View>
    </View>
  );
}
