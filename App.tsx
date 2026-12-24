import { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigation } from './src/navigation';
import { store } from './src/store';
import { colors } from './src/theme';

export default function App() {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.documentElement.style.height = '100%';
    document.body.style.height = '100%';
    document.body.style.margin = '0';
    document.body.style.background = '#D7DCE8';
    const root = document.getElementById('root');
    if (root) {
      root.style.height = '100%';
      root.style.display = 'flex';
    }
  }, []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <View style={styles.shell}>
          <View style={styles.frame}>
            <AppNavigation />
          </View>
        </View>
        <StatusBar style="dark" />
      </SafeAreaProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    width: '100%',
    backgroundColor: Platform.OS === 'web' ? '#D7DCE8' : colors.page,
    alignItems: 'center',
  },
  frame: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 430 : undefined,
    backgroundColor: colors.page,
    overflow: 'hidden',
  },
});
