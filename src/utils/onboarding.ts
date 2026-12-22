const AVATAR_CHOICE_KEY_PREFIX = 'cadence:avatar-selected:';
const APP_TOUR_KEY_PREFIX = 'kade:app-tour-completed:';
const APP_TOUR_PENDING_KEY_PREFIX = 'kade:app-tour-pending:';
const RETURNING_USER_KEY = 'kade:returning-user:v2';

export function markReturningUser(): void {
  try {
    localStorage.setItem(RETURNING_USER_KEY, '1');
  } catch {
    // Storage can be unavailable in restricted/private contexts.
  }
}

export function isReturningUser(): boolean {
  try {
    return localStorage.getItem(RETURNING_USER_KEY) === '1';
  } catch {
    return false;
  }
}

export function hasChosenAvatar(userId: string | null | undefined): boolean {
  if (!userId) return false;
  try {
    return localStorage.getItem(`${AVATAR_CHOICE_KEY_PREFIX}${userId}`) === '1';
  } catch {
    return false;
  }
}

export function markAvatarChosen(userId: string): void {
  localStorage.setItem(`${AVATAR_CHOICE_KEY_PREFIX}${userId}`, '1');
  markReturningUser();
}

export function hasCompletedAppTour(userId: string | null | undefined): boolean {
  if (!userId) return true;
  try {
    return localStorage.getItem(`${APP_TOUR_KEY_PREFIX}${userId}`) === '1';
  } catch (error) {
    console.error('[onboarding] failed to read app tour status:', error);
    return true;
  }
}

export function markAppTourCompleted(userId: string): void {
  try {
    localStorage.setItem(`${APP_TOUR_KEY_PREFIX}${userId}`, '1');
  } catch (error) {
    console.error('[onboarding] failed to save app tour status:', error);
  }
}

export function markAppTourPending(userId: string): void {
  try {
    localStorage.setItem(`${APP_TOUR_PENDING_KEY_PREFIX}${userId}`, '1');
  } catch (error) {
    console.error('[onboarding] failed to queue app tour:', error);
  }
}

export function consumePendingAppTour(userId: string): boolean {
  try {
    const key = `${APP_TOUR_PENDING_KEY_PREFIX}${userId}`;
    const pending = localStorage.getItem(key) === '1';
    if (pending) localStorage.removeItem(key);
    return pending;
  } catch (error) {
    console.error('[onboarding] failed to read pending app tour:', error);
    return false;
  }
}
