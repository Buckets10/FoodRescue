import React from 'react';
import { Pressable, Text, View } from 'react-native';

/** Menangkap error render agar aplikasi tidak layar putih. */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
    state = { failed: false };
    static getDerivedStateFromError() { return { failed: true }; }
    componentDidCatch(e: Error) { console.error(e.message); }
    render() {
        if (!this.state.failed) return this.props.children;
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
                <Text>Terjadi kesalahan pada aplikasi.</Text>
                <Pressable accessibilityRole="button" onPress={() => this.setState({ failed: false })}>
                    <Text style={{ padding: 16, color: '#1565c0' }}>Coba lagi</Text>
                </Pressable>
            </View>
        );
    }
}
