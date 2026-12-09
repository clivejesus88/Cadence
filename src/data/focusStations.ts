import {
  AudioLinesIcon,
  CloudRainIcon,
  Music2Icon,
  PianoIcon,
  RadioIcon,
  WavesIcon
} from 'lucide-react';
import { FocusStation } from '../types/sound';

export const focusStations: FocusStation[] = [
  {
    id: 'somafm-groovesalad',
    name: 'Groove Salad',
    description: 'Chilled ambient and downtempo beats',
    icon: WavesIcon,
    premium: false,
    category: 'focus',
    accent: '#c4b5fd',
    provider: 'SomaFM',
    sourceUrl: 'https://somafm.com/groovesalad/',
    streamUrls: [
      'https://ice6.somafm.com/groovesalad-128-mp3',
      'https://ice4.somafm.com/groovesalad-128-mp3',
      'https://ice2.somafm.com/groovesalad-128-mp3',
      'https://ice5.somafm.com/groovesalad-128-mp3'
    ],
    fallbackSoundId: 'study-flow',
    tag: 'Downtempo · vocals may occur'
  },
  {
    id: 'somafm-dronezone',
    name: 'Drone Zone',
    description: 'Atmospheric textures with minimal beats',
    icon: AudioLinesIcon,
    premium: false,
    category: 'focus',
    accent: '#38bdf8',
    provider: 'SomaFM',
    sourceUrl: 'https://somafm.com/dronezone/',
    streamUrls: [
      'https://ice4.somafm.com/dronezone-128-mp3',
      'https://ice6.somafm.com/dronezone-128-mp3',
      'https://ice2.somafm.com/dronezone-128-mp3',
      'https://ice5.somafm.com/dronezone-128-mp3'
    ],
    fallbackSoundId: 'deep-focus',
    tag: 'Deep ambient · minimal beats'
  },
  {
    id: 'somafm-deepspaceone',
    name: 'Deep Space One',
    description: 'Deep ambient, experimental, and space music',
    icon: RadioIcon,
    premium: false,
    category: 'focus',
    accent: '#818cf8',
    provider: 'SomaFM',
    sourceUrl: 'https://somafm.com/deepspaceone/',
    streamUrls: [
      'https://ice6.somafm.com/deepspaceone-128-mp3',
      'https://ice4.somafm.com/deepspaceone-128-mp3',
      'https://ice2.somafm.com/deepspaceone-128-mp3',
      'https://ice5.somafm.com/deepspaceone-128-mp3'
    ],
    fallbackSoundId: 'soft-instrumental',
    tag: 'Ambient · usually instrumental'
  },
  {
    id: 'somafm-groovesalad-classic',
    name: 'Groove Salad Classic',
    description: 'The early-2000s mix of chilled ambient grooves',
    icon: Music2Icon,
    premium: false,
    category: 'ambience',
    accent: '#a78bfa',
    provider: 'SomaFM',
    sourceUrl: 'https://somafm.com/gsclassic/',
    streamUrls: [
      'https://ice4.somafm.com/gsclassic-128-mp3',
      'https://ice6.somafm.com/gsclassic-128-mp3',
      'https://ice2.somafm.com/gsclassic-128-mp3',
      'https://ice5.somafm.com/gsclassic-128-mp3'
    ],
    fallbackSoundId: 'study-flow',
    tag: 'Downtempo · vocals may occur'
  },
  {
    id: 'somafm-beatblender',
    name: 'Beat Blender',
    description: 'Deep house and downtempo chill',
    icon: RadioIcon,
    premium: false,
    category: 'ambience',
    accent: '#f472b6',
    provider: 'SomaFM',
    sourceUrl: 'https://somafm.com/beatblender/',
    streamUrls: [
      'https://ice4.somafm.com/beatblender-128-mp3',
      'https://ice6.somafm.com/beatblender-128-mp3',
      'https://ice2.somafm.com/beatblender-128-mp3',
      'https://ice5.somafm.com/beatblender-128-mp3'
    ],
    fallbackSoundId: 'study-flow',
    tag: 'Steady electronic pulse · vocals may occur'
  },
  {
    id: 'kusc-classical',
    name: 'KUSC Classical',
    description: 'Classical music from Classical California',
    icon: PianoIcon,
    premium: false,
    category: 'music',
    accent: '#fbbf24',
    provider: 'Classical California',
    sourceUrl: 'https://www.classicalcalifornia.org/',
    streamUrls: [
      'https://playerservices.streamtheworld.com/api/livestream-redirect/KUSCMP128.mp3',
      'https://playerservices.streamtheworld.com/api/livestream-redirect/KUSCMP256.mp3'
    ],
    fallbackSoundId: 'classical',
    tag: 'Classical · vocal works and talk may occur'
  },
  {
    id: 'jazz24',
    name: 'Jazz24',
    description: 'Around-the-clock jazz from KNKX',
    icon: Music2Icon,
    premium: false,
    category: 'music',
    accent: '#34d399',
    provider: 'KNKX',
    sourceUrl: 'https://www.jazz24.org/',
    streamUrls: [
      'https://knkx-live-a.edge.audiocdn.com/6285_128k',
      'https://knkx-live-a.edge.audiocdn.com/6285_256k'
    ],
    fallbackSoundId: 'jazz',
    tag: 'Jazz · vocal standards may occur'
  },
  {
    id: 'somafm-sonicuniverse',
    name: 'Sonic Universe',
    description: 'Eclectic jazz and adventurous fusion',
    icon: Music2Icon,
    premium: false,
    category: 'music',
    accent: '#22c55e',
    provider: 'SomaFM',
    sourceUrl: 'https://somafm.com/sonicuniverse/',
    streamUrls: [
      'https://ice6.somafm.com/sonicuniverse-128-mp3',
      'https://ice2.somafm.com/sonicuniverse-128-mp3',
      'https://ice4.somafm.com/sonicuniverse-128-mp3',
      'https://ice5.somafm.com/sonicuniverse-128-mp3'
    ],
    fallbackSoundId: 'jazz',
    tag: 'Jazz · vocals may occur'
  },
  {
    id: 'somafm-illinois-street-lounge',
    name: 'Illinois Street Lounge',
    description: 'Vintage lounge, exotica, and bachelor-pad classics',
    icon: Music2Icon,
    premium: false,
    category: 'music',
    accent: '#f59e0b',
    provider: 'SomaFM',
    sourceUrl: 'https://somafm.com/illstreet/',
    streamUrls: [
      'https://ice6.somafm.com/illstreet-128-mp3',
      'https://ice4.somafm.com/illstreet-128-mp3',
      'https://ice2.somafm.com/illstreet-128-mp3',
      'https://ice5.somafm.com/illstreet-128-mp3'
    ],
    fallbackSoundId: 'jazz',
    tag: 'Lounge and jazz · vocals may occur'
  },
  {
    id: 'radio-paradise-mellow',
    name: 'Mellow Mix',
    description: 'A relaxed, eclectic mix of mellow music',
    icon: CloudRainIcon,
    premium: false,
    category: 'ambience',
    accent: '#06b6d4',
    provider: 'Radio Paradise',
    sourceUrl: 'https://www.radioparadise.com/',
    streamUrls: ['https://stream.radioparadise.com/mellow-128'],
    fallbackSoundId: 'soft-instrumental',
    tag: 'Mellow mix · vocals common'
  }
];
