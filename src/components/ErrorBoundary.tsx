import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../config/theme';

/** Menangkap error render agar aplikasi tidak layar putih. */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
    state = { failed: false };
    static getDerivedStateFromError() { return { failed: true }; }
    componentDidCatch(e: Error, info: React.ErrorInfo) {
        console.error('ErrorBoundary:', e.message);
        if (__DEV__ && info.componentStack) {
            console.error(info.componentStack);
        }
    }
    render() {
        if (!this.state.failed) return this.props.children;
        return (
            <View style={styles.container}>
                <Text style={styles.text} accessibilityRole="alert">Terjadi kesalahan pada aplikasi.</Text>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Coba lagi"
                    onPress={() => this.setState({ failed: false })}
                >
                    <Text style={styles.retry}>Coba lagi</Text>
                </Pressable>
            </View>
        );
    }
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: COLORS.white },
    text: { fontSize: 16, textAlign: 'center', marginBottom: 8 },
    retry: { padding: 16, color: COLORS.link, fontWeight: '700' },
});
