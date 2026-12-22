import { BlockedApp } from '../types/blocklist';

export const blockedApps: BlockedApp[] = [
{ id: 'instagram', name: 'Instagram', color: '#E1306C', blockedByDefault: true, packages: ['com.instagram.android'] },
{ id: 'tiktok', name: 'TikTok', color: '#25F4EE', blockedByDefault: true, packages: ['com.zhiliaoapp.musically', 'com.ss.android.ugc.trill'] },
{ id: 'youtube', name: 'YouTube', color: '#FF0000', blockedByDefault: true, packages: ['com.google.android.youtube'] },
{ id: 'x', name: 'X / Twitter', color: '#1DA1F2', blockedByDefault: false, packages: ['com.twitter.android'] },
{ id: 'reddit', name: 'Reddit', color: '#FF4500', blockedByDefault: false, packages: ['com.reddit.frontpage'] },
{ id: 'messages', name: 'Messages', color: '#34C759', blockedByDefault: false, packages: ['com.google.android.apps.messaging', 'com.android.messaging'] }];