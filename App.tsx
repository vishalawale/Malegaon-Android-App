
import React, {useEffect, useState} from 'react';
import {StatusBar, View, ActivityIndicator} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';

import {RootNavigator} from '@app/navigation/RootNavigator';

import {initializeI18n} from './src/shared/localization/i18n';

export default function App() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
     let isMounted = true;
    const initializeApp = async () => {
      try{
      await initializeI18n();
      }catch(error){
        console.error('i18n initialization failed:', error);
      } finally {
        if (isMounted) {
      setIsReady(true);
        }
      }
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
