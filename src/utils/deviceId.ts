import AsyncStorage from '@react-native-async-storage/async-storage';
import uuid from 'react-native-uuid';

const DEVICE_ID_KEY = 'com.bulle.deviceID';

class DeviceIdentifier {
  private static instance: DeviceIdentifier;
  private deviceId: string | null = null;

  private constructor() {}

  static getInstance(): DeviceIdentifier {
    if (!DeviceIdentifier.instance) {
      DeviceIdentifier.instance = new DeviceIdentifier();
    }
    return DeviceIdentifier.instance;
  }

  async getId(): Promise<string> {
    if (this.deviceId) {
      return this.deviceId;
    }

    try {
      let storedId = await AsyncStorage.getItem(DEVICE_ID_KEY);

      if (!storedId) {
        storedId = uuid.v4() as string;
        await AsyncStorage.setItem(DEVICE_ID_KEY, storedId);
      }

      this.deviceId = storedId;
      return storedId;
    } catch (error) {
      console.error('Error getting device ID:', error);
      // Fallback to a random ID if storage fails
      this.deviceId = uuid.v4() as string;
      return this.deviceId;
    }
  }
}

export const deviceIdentifier = DeviceIdentifier.getInstance();
