import { supabase } from '../lib/supabase';
import { SharedFocusParticipant, SharedFocusSession, SharedFocusTask } from '../types/sharedFocus';

function getClient() {
  if (!supabase) throw new Error('Shared focus needs a connected Kade account.');
  return supabase;
}

function throwOnError(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
}

export async function createSharedFocusSession(input: {
  title: string;
  durationSeconds: number;
  displayName: string;
  avatarUrl: string;
  tasks: string[];
}): Promise<{ id: string; inviteCode: string }> {
  const { data, error } = await getClient().rpc('create_shared_focus_session', {
    p_title: input.title,
    p_duration_seconds: input.durationSeconds,
    p_display_name: input.displayName,
    p_avatar_url: input.avatarUrl,
    p_tasks: input.tasks.map((title) => ({ title }))
  });
  throwOnError(error);
  const result = Array.isArray(data) ? data[0] : data;
  if (!result?.session_id || !result?.invite_code) {
    throw new Error('The shared room was created without an invite link.');
  }
  return { id: result.session_id, inviteCode: result.invite_code };
}

export async function joinSharedFocusSession(input: {
  inviteCode: string;
  displayName: string;
  avatarUrl: string;
}): Promise<string> {
  const { data, error } = await getClient().rpc('join_shared_focus_session', {
    p_invite_code: input.inviteCode,
    p_display_name: input.displayName,
    p_avatar_url: input.avatarUrl
  });
  throwOnError(error);
  if (typeof data !== 'string') throw new Error('Could not join this shared focus session.');
  return data;
}

export async function loadSharedFocusRoom(sessionId: string): Promise<{
  session: SharedFocusSession;
  participants: SharedFocusParticipant[];
  tasks: SharedFocusTask[];
}> {
  const client = getClient();
  const [sessionResult, participantResult, taskResult] = await Promise.all([
    client.from('shared_focus_sessions')
      .select('id, invite_code, host_id, title, target_seconds, status, started_at, elapsed_seconds, expires_at')
      .eq('id', sessionId)
      .single(),
    client.from('shared_focus_participants')
      .select('user_id, display_name, avatar_url, joined_at, last_seen_at')
      .eq('session_id', sessionId)
      .order('joined_at'),
    client.from('shared_focus_tasks')
      .select('id, title, completed, position')
      .eq('session_id', sessionId)
      .order('position')
      .order('created_at')
  ]);
  throwOnError(sessionResult.error);
  throwOnError(participantResult.error);
  throwOnError(taskResult.error);
  return {
    session: sessionResult.data as SharedFocusSession,
    participants: participantResult.data as SharedFocusParticipant[],
    tasks: taskResult.data as SharedFocusTask[]
  };
}

export async function controlSharedFocusSession(sessionId: string, action: 'start' | 'pause' | 'resume' | 'complete' | 'end'): Promise<void> {
  const { error } = await getClient().rpc('control_shared_focus_session', {
    p_session_id: sessionId,
    p_action: action
  });
  throwOnError(error);
}

export async function heartbeatSharedFocusSession(sessionId: string): Promise<void> {
  const { error } = await getClient().rpc('heartbeat_shared_focus_session', {
    p_session_id: sessionId
  });
  throwOnError(error);
}

export async function recordSharedFocusCompletion(sessionId: string): Promise<number | null> {
  const { data, error } = await getClient().rpc('record_shared_focus_completion', {
    p_session_id: sessionId
  });
  throwOnError(error);
  return typeof data === 'number' ? data : null;
}

export async function getSharedFocusWeeklyCount(): Promise<number> {
  const { data, error } = await getClient().rpc('get_shared_focus_weekly_count');
  throwOnError(error);
  if (typeof data !== 'number') throw new Error('Could not load your shared focus count.');
  return data;
}

export async function addSharedFocusTask(sessionId: string, userId: string, title: string, position: number): Promise<void> {
  const { error } = await getClient().from('shared_focus_tasks').insert({
    session_id: sessionId,
    created_by: userId,
    title,
    position
  });
  throwOnError(error);
}

export async function updateSharedFocusTask(taskId: string, completed: boolean): Promise<void> {
  const { error } = await getClient().from('shared_focus_tasks').update({ completed }).eq('id', taskId);
  throwOnError(error);
}

export async function leaveSharedFocusSession(sessionId: string): Promise<void> {
  const { error } = await getClient().rpc('leave_shared_focus_session', {
    p_session_id: sessionId
  });
  throwOnError(error);
}

export async function removeSharedFocusParticipant(sessionId: string, userId: string): Promise<void> {
  const { error } = await getClient().rpc('remove_shared_focus_participant', {
    p_session_id: sessionId,
    p_user_id: userId
  });
  throwOnError(error);
}

export function subscribeToSharedFocusSession(
  sessionId: string,
  onChange: () => void,
  onError: (message: string) => void
): () => void {
  const client = getClient();
  const channel = client.channel(`shared-focus:${sessionId}`)
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'shared_focus_sessions',
      filter: `id=eq.${sessionId}`
    }, onChange)
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'shared_focus_participants',
      filter: `session_id=eq.${sessionId}`
    }, onChange)
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'shared_focus_tasks',
      filter: `session_id=eq.${sessionId}`
    }, onChange)
    .subscribe((status: string, error?: Error) => {
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        onError(error?.message ?? 'Live updates are unavailable. Reconnecting…');
      }
    });
  return () => {
    void client.removeChannel(channel);
  };
}
