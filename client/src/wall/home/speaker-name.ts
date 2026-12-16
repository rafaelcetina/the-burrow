import { t } from '../../../../shared/i18n/index.ts';

/** Demo and default Home Assistant speaker friendly names → wallUi.music.speaker* keys. */
const KNOWN_SPEAKERS: Readonly<Record<string, 'wallUi.music.speakerKitchen' | 'wallUi.music.speakerDiningRoom' | 'wallUi.music.speakerLivingRoom' | 'wallUi.music.speakerStudy' | 'wallUi.music.speakerPlayroom' | 'wallUi.music.speakerPrimaryBedroom' | 'wallUi.music.speakerKidsRoom1' | 'wallUi.music.speakerKidsRoom2'>> = {
  Kitchen: 'wallUi.music.speakerKitchen',
  'Dining Room': 'wallUi.music.speakerDiningRoom',
  'Living Room': 'wallUi.music.speakerLivingRoom',
  Study: 'wallUi.music.speakerStudy',
  Playroom: 'wallUi.music.speakerPlayroom',
  'Primary Bedroom': 'wallUi.music.speakerPrimaryBedroom',
  'Kids Room 1': 'wallUi.music.speakerKidsRoom1',
  'Kids Room 2': 'wallUi.music.speakerKidsRoom2',
};

/** A speaker or room label on the wall: known demo names localize; custom HA names stay as sent. */
export function wallSpeakerName(name: string): string {
  const key = KNOWN_SPEAKERS[name];
  return key ? t(key) : name;
}