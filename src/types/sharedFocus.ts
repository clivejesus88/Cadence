export type SharedFocusStatus = 'planned' | 'running' | 'paused' | 'completed' | 'ended';

export interface SharedFocusSession {
  id: string;
  invite_code: string;
  host_id: string;
  title: string;
  target_seconds: number;
  status: SharedFocusStatus;
  started_at: string | null;
  elapsed_seconds: number;
  expires_at: string;
}

export interface SharedFocusParticipant {
  user_id: string;
  display_name: string;
  avatar_url: string;
  joined_at: string;
  last_seen_at: string;
}

export interface SharedFocusTask {
  id: string;
  title: string;
  completed: boolean;
  position: number;
}
