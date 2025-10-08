import { Button } from '@/components/buttons/PrimaryButton';
import { ThemedText } from '@/components/typography/ThemedText';
import { usePlayersStore } from '@/store/usePlayersStore';
import type { Player } from '@/types/types';
import { Rate } from '@/utils/rate';
import { Role } from '@/utils/role';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Use the utility methods from Role and Rate classes

export default function EditPlayerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const players = usePlayersStore((s) => s.players);
  const updatePlayer = usePlayersStore((s) => s.updatePlayer);
  const removePlayer = usePlayersStore((s) => s.removePlayer);

  const player = useMemo(() => players.find((p) => p.id === id), [players, id]);

  const [name, setName] = useState(player?.name ?? '');
  const [rating, setRating] = useState<Rate>(player?.rating ?? Rate.A);
  const [description, setDescription] = useState(player?.description ?? '');
  const [role, setRole] = useState<Role>(player?.role ?? Role.AN);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const cycleRating = () => {
    setRating(Rate.next(rating));
  };

  const cycleRole = () => {
    setRole(Role.next(role));
  };

  const handleSave = () => {
    if (!player) return;
    updatePlayer(player.id, {
      name,
      rating,
      description,
      role,
    });
    router.back();
  };

  const handleDelete = () => setConfirmDelete(true);
  const cancelDelete = () => setConfirmDelete(false);
  const handleConfirmDelete = () => {
    if (!player) return;
    removePlayer(player.id);
    setConfirmDelete(false);
    router.back();
  };

  if (!player) {
    return (
      <View className="flex-1 items-center justify-center bg-surfaceSecondary dark:bg-surfaceSecondary-dark">
        <ThemedText color="text">Player not found</ThemedText>
      </View>
    );
  }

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
            onPress={cycleRole}
            className="w-16 h-16 items-center justify-center bg-surfacePrimary dark:bg-surfacePrimary-dark border border-borderPrimaryDefault"
            accessibilityRole="button"
            accessibilityLabel="Toggle role"
          >
            <ThemedText color="text">{role.code}</ThemedText>
          </Pressable>
          <Pressable
            onPress={cycleRating}
            className="w-16 h-16 items-center justify-center bg-surfacePrimary dark:bg-surfacePrimary-dark border border-borderPrimaryDefault"
            accessibilityRole="button"
            accessibilityLabel="Toggle rating"
          >
            <ThemedText color="text">{rating.code}</ThemedText>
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
          <Button title="Delete" variant="secondary" onPress={handleDelete} className="flex-1" />
          <Button title="Save" onPress={handleSave} className="flex-1" />
        </View>
      </View>

      {confirmDelete && (
        <View className="absolute inset-0 justify-center items-center px-8 bg-black/40">
          <View className="p-5 w-full bg-surfacePrimary dark:bg-surfacePrimary-dark">
            <ThemedText weight="bold" className="text-[18px] mb-3" color="text">
              Remove this player?
            </ThemedText>
            <View className="flex-row gap-3 mt-2">
              <Button title="No" variant="secondary" className="flex-1" onPress={cancelDelete} />
              <Button title="Yes" className="flex-1" onPress={handleConfirmDelete} />
            </View>
          </View>
        </View>
      )}
    </View>
  );
}
