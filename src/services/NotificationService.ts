export class NotificationService {
  private static permission: NotificationPermission = 'default';

  static async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('Notifications not supported in this browser');
      return false;
    }

    this.permission = await Notification.requestPermission();
    return this.permission === 'granted';
  }

  static get isGranted(): boolean {
    return 'Notification' in window && Notification.permission === 'granted';
  }

  static async show(title: string, options?: NotificationOptions) {
    if (!this.isGranted) return;

    // Only show if the page is not visible
    if (document.visibilityState === 'visible') return;

    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        registration.showNotification(title, {
          icon: 'https://api.dicebear.com/7.x/bottts/svg?seed=FastChat&backgroundColor=5865f2',
          badge: 'https://api.dicebear.com/7.x/bottts/svg?seed=FastChat&backgroundColor=5865f2',
          ...options
        });
      } else {
        new Notification(title, {
          icon: 'https://api.dicebear.com/7.x/bottts/svg?seed=FastChat&backgroundColor=5865f2',
          ...options
        });
      }
    } catch (error) {
      console.error('Error showing notification:', error);
    }
  }
}
