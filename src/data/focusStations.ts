import {
  AudioLinesIcon,
  CloudRainIcon,
  Music2Icon,
  PianoIcon,
  RadioIcon,
  WavesIcon
} from 'lucide-react';
import { FocusStation } from '../types/sound';

const radioBrowserStationUrl = (id: string) =>
  `https://www.radio-browser.info/#/stations/byuuid/${id}`;

export const focusStations: FocusStation[] = [
  {
    id: 'ambient-sleeping-pill',
    name: 'Ambient Sleeping Pill',
    description: 'Slow ambient, chillout, and electronic music',
    icon: AudioLinesIcon,
    premium: false,
    category: 'focus',
    accent: '#818cf8',
    provider: 'Ambient Sleeping Pill',
    sourceUrl: 'https://ambientsleepingpill.com/',
    radioBrowserId: '5886456b-6ed3-40c8-a2c4-4167793d225b',
    streamUrls: ['https://radio.stereoscenic.com/asp-h'],
    fallbackSoundId: 'deep-focus',
    tag: 'Ambient · usually instrumental'
  },
  {
    id: 'your-classical-relax',
    name: 'YourClassical Relax',
    description: 'A calmer classical music stream',
    icon: PianoIcon,
    premium: false,
    category: 'focus',
    accent: '#fbbf24',
    provider: 'YourClassical',
    sourceUrl: 'https://www.yourclassical.org/',
    radioBrowserId: '960ac54b-0601-11e8-ae97-52543be04c81',
    streamUrls: [
      'https://relax.stream.publicradio.org/relax.mp3',
      'http://relax.stream.publicradio.org/relax.mp3'
    ],
    fallbackSoundId: 'classical',
    tag: 'Classical · vocal works may occur'
  },
  {
    id: 'kusc-classical',
    name: 'KUSC Classical',
    description: 'Classical music from Classical California',
    icon: PianoIcon,
    premium: false,
    category: 'music',
    accent: '#f59e0b',
    provider: 'Classical California',
    sourceUrl: 'https://www.classicalcalifornia.org/',
    radioBrowserId: '21290f3a-26db-4bc6-a5e2-6266893ebb11',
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
    radioBrowserId: 'c60cb1ef-b88f-4bbc-a24b-e911a534259f',
    streamUrls: [
      'https://knkx-live-a.edge.audiocdn.com/6285_128k',
      'https://knkx-live-a.edge.audiocdn.com/6285_256k'
    ],
    fallbackSoundId: 'jazz',
    tag: 'Jazz · vocal standards may occur'
  },
  {
    id: '101-smooth-jazz',
    name: '101 Smooth Jazz',
    description: 'Easy-listening and smooth jazz',
    icon: Music2Icon,
    premium: false,
    category: 'music',
    accent: '#22c55e',
    provider: '101 Smooth Jazz',
    sourceUrl: 'https://101smoothjazz.com/',
    radioBrowserId: 'd28420a4-eccf-47a2-ace1-088c7e7cb7e0',
    streamUrls: [
      'https://jking.cdnstream1.com/b22139_128mp3',
      'http://jking.cdnstream1.com/b22139_128mp3'
    ],
    fallbackSoundId: 'jazz',
    tag: 'Smooth jazz · vocals may occur'
  },
  {
    id: 'lofi-247',
    name: 'Lofi 24/7',
    description: 'A continuous lofi and chillout stream',
    icon: RadioIcon,
    premium: false,
    category: 'ambience',
    accent: '#f472b6',
    provider: 'Lofi 24/7',
    sourceUrl: 'https://lofi247.com/',
    radioBrowserId: '4260f1f5-d5b3-44d5-9666-355da4da0b21',
    streamUrls: [
      'https://usa9.fastcast4u.com/proxy/jamz?mp=/1',
      'http://usa9.fastcast4u.com/proxy/jamz?mp=/1'
    ],
    fallbackSoundId: 'study-flow',
    tag: 'Lofi · vocals may occur'
  },
  {
    id: 'radio-swiss-jazz',
    name: 'Radio Swiss Jazz',
    description: 'A continuous mix of jazz and related styles',
    icon: WavesIcon,
    premium: false,
    category: 'music',
    accent: '#06b6d4',
    provider: 'Radio Swiss Jazz',
    sourceUrl: 'https://www.radioswissjazz.ch/',
    radioBrowserId: '97796a69-e2f9-4346-b878-70e1a49bbde2',
    streamUrls: [
      'https://stream.srg-ssr.ch/m/rsj/mp3_128',
      'http://stream.srg-ssr.ch/m/rsj/mp3_128'
    ],
    fallbackSoundId: 'jazz',
    tag: 'Jazz · vocals may occur'
  },
  {
    id: 'radio-paradise-mellow',
    name: 'Mellow Mix',
    description: 'A relaxed, eclectic mix of mellow music',
    icon: CloudRainIcon,
    premium: false,
    category: 'ambience',
    accent: '#38bdf8',
    provider: 'Radio Paradise',
    sourceUrl: 'https://www.radioparadise.com/',
    radioBrowserId: 'e796d05e-f71b-11e9-bbf2-52543be04c81',
    streamUrls: ['https://stream.radioparadise.com/mellow-128'],
    fallbackSoundId: 'soft-instrumental',
    tag: 'Mellow mix · vocals common'
  }
];

export { radioBrowserStationUrl };
