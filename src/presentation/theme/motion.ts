import { Platform } from 'react-native';

/** Whether animations run on the phone's own thread; the browser has no native driver. */
export const USE_NATIVE_DRIVER = Platform.OS !== 'web';
