import React from 'react';
import { COLORS } from '../config/theme';
import { StyleSheet, TextInput } from 'react-native';

export const SearchBox = React.memo(function SearchBox({ value, onChangeText }: { value: string; onChangeText: (t: string) => void }) {
    return (
        <TextInput
            style={styles.input}
            value={value}
            onChangeText={onChangeText}
            placeholder="Cari makanan atau donatur…"
            accessibilityLabel="Cari makanan atau donatur"
            returnKeyType="search"
            autoCorrect={false}
        />
    );
});

const styles = StyleSheet.create({
    input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, marginBottom: 8, minHeight: 44 },
});
