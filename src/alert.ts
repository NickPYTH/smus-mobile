import { Alert, Platform } from 'react-native';

type ConfirmOptions = {
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
};

/** На вебе Alert с кнопками не работает — подменяем confirm/alert. */
export const confirm = (title: string, message?: string, options?: ConfirmOptions) =>
  new Promise<boolean>((resolve) => {
    if (Platform.OS === 'web') {
      resolve(window.confirm(message ? `${title}\n\n${message}` : title));
      return;
    }
    Alert.alert(title, message, [
      { text: options?.cancelText ?? 'Отмена', style: 'cancel', onPress: () => resolve(false) },
      {
        text: options?.confirmText ?? 'OK',
        style: options?.destructive ? 'destructive' : 'default',
        onPress: () => resolve(true),
      },
    ]);
  });

export const showAlert = (title: string, message?: string) => {
  if (Platform.OS === 'web') {
    window.alert(message ? `${title}\n\n${message}` : title);
    return;
  }
  Alert.alert(title, message);
};