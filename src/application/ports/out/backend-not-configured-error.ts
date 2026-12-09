/**
 * The app was built without the backend's address (`EXPO_PUBLIC_API_URL`), so no account or sync is possible. The
 * games still open and save on the device.
 */
export class BackendNotConfiguredError extends Error {
  constructor() {
    super('The backend address is not configured');
    this.name = 'BackendNotConfiguredError';
  }
}
