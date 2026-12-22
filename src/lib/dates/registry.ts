import type { HazeCalendarIdentifier, HazeDateAdapter } from './adapter';

import { gregoryAdapter } from './gregory';
import { islamicUmalquraAdapter } from './islamic';
import { persianAdapter } from './persian';
import { hebrewAdapter } from './hebrew';
import { japaneseAdapter } from './japanese';
import { buddhistAdapter } from './buddhist';
import { ethiopicAdapter } from './ethiopic';

export function getAdapter(identifier: HazeCalendarIdentifier): HazeDateAdapter {
  switch (identifier) {
    case 'gregory':
      return gregoryAdapter;
    case 'islamic-umalqura':
      return islamicUmalquraAdapter;
    case 'persian':
      return persianAdapter;
    case 'hebrew':
      return hebrewAdapter;
    case 'japanese':
      return japaneseAdapter;
    case 'buddhist':
      return buddhistAdapter;
    case 'ethiopic':
      return ethiopicAdapter;
    default:
      throw new RangeError(`Unknown calendar identifier: ${String(identifier)}`);
  }
}
