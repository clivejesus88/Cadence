import { useCallback, useEffect, useState } from 'react';
import { ShieldCheckIcon } from 'lucide-react';
import { useNativeBlocker } from '../../contexts/NativeBlockerContext';
import type { NativeBlockerStatus } from '../../contexts/NativeBlockerContext';
import { Modal, ModalHeader } from '../ui/Modal';

const unavailableStatus: NativeBlockerStatus = {
  available: false,
  accessibilityEnabled: false,
  consented: false,
};

export function NativeBlockerPanel() {
  const blocker = useNativeBlocker();
  const [status, setStatus] = useState<NativeBlockerStatus | null>(null);
  const [showDisclosure, setShowDisclosure] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshStatus = useCallback(() => {
    if (!blocker) return;
    void blocker.getStatus().then(setStatus).catch((cause: unknown) => {
      console.error('[native-blocker] Failed to read Android blocker status:', cause);
      setError('Could not check Android blocking permission. Try again.');
    });
  }, [blocker]);

  useEffect(() => {
    refreshStatus();
    window.addEventListener('focus', refreshStatus);
    document.addEventListener('visibilitychange', refreshStatus);
    return () => {
      window.removeEventListener('focus', refreshStatus);
      document.removeEventListener('visibilitychange', refreshStatus);
    };
  }, [refreshStatus]);

  const currentStatus = status ?? unavailableStatus;
  const buttonLabel = !blocker
    ? 'Android app blocking'
    : !currentStatus.available
      ? 'Build Kade for Android'
      : currentStatus.accessibilityEnabled
        ? 'Manage Android permission'
        : currentStatus.consented
          ? 'Open Android settings'
          : 'Set up app blocking';

  const openSettings = async () => {
    if (!blocker || !currentStatus.available) return;
    setError(null);
    try {
      if (!currentStatus.consented) {
        await blocker.acceptDisclosure();
      }
      setShowDisclosure(false);
      await blocker.openSettings();
    } catch (cause) {
      console.error('[native-blocker] Failed to open Android accessibility settings:', cause);
      setError('Could not open Android accessibility settings. Open them from system Settings.');
    }
  };

  return (
    <>
      <section className="glass mt-6 rounded-2xl p-4 lg:mt-8">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-ember-500/10">
            <ShieldCheckIcon className="h-5 w-5 text-ember-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white">Android app blocking</p>
            <p className="mt-1 text-xs leading-relaxed text-neutral-400">
              Selected apps are blocked during focus sessions or their scheduled windows on Android.
              On the web, this plan remains a reminder.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-neutral-500">
              {blocker
                ? !currentStatus.available
                  ? 'A custom Android build is required; this feature is not available in Expo Go.'
                  : currentStatus.accessibilityEnabled
                    ? 'Android permission is enabled. Foreground checks stay on this device.'
                    : 'Set up Android Accessibility access to enforce your app rules.'
                : 'Device-level enforcement is available in the Android app; web rules remain reminders.'}
            </p>
            {error && <p role="alert" className="mt-2 text-xs text-red-300">{error}</p>}
            <button
              type="button"
              onClick={() => {
                if (currentStatus.consented) void openSettings();
                else setShowDisclosure(true);
              }}
              disabled={!blocker || !currentStatus.available}
              className="hit-slop mt-3 min-h-11 rounded-full bg-ember-500 px-4 py-2 text-xs font-bold text-ink-950 transition-colors hover:bg-ember-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {buttonLabel}
            </button>
          </div>
        </div>
      </section>

      <Modal
        open={showDisclosure}
        onClose={() => setShowDisclosure(false)}
        dismissOnBackdrop={false}
        contentClassName="!p-5"
      >
        <ModalHeader
          eyebrow="Android permission"
          title="How app blocking works"
          subtitle="Please review this before opening Android settings."
          onClose={() => setShowDisclosure(false)}
        />
        <div className="mt-4 space-y-3 text-sm leading-relaxed text-neutral-300">
          <p>
            Kade uses Android Accessibility to detect when an app you selected comes to the
            foreground, then shows a focus reminder over it.
          </p>
          <p>
            Kade reads only the foreground app’s package name. It does not read screen text,
            record keystrokes, or send app-usage data to a server. Rule settings continue to follow
            your existing Kade account-sync preferences.
          </p>
          <p>You can turn the permission off at any time in Android Settings.</p>
        </div>
        <div className="modal-footer mt-5">
          <button
            type="button"
            onClick={() => setShowDisclosure(false)}
            className="glass min-h-11 rounded-full px-5 text-sm font-semibold text-neutral-300"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void openSettings()}
            className="min-h-11 flex-1 rounded-full bg-gradient-to-r from-ember-500 to-ember-600 px-4 text-sm font-bold text-white"
          >
            I agree, continue
          </button>
        </div>
      </Modal>
    </>
  );
}
