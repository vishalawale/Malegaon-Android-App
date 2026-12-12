
import React, {useEffect, useState} from 'react';
import {StatusBar, View, ActivityIndicator} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';

import {RootNavigator} from '@app/navigation/RootNavigator';

import {initializeI18n} from './src/shared/localization/i18n';

export default function App() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const initializeApp = async () => {
      await initializeI18n();
      setIsReady(true);
    };

    initializeApp();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />

      {isReady ? (
        <RootNavigator />
      ) : (
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          <ActivityIndicator size="large" color="#501900" />
        </View>
      )}
    </SafeAreaProvider>
  );
}
