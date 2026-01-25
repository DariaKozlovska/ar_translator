// src/constants/AnotherLanguages.ts
import PolishFlag from '@/assets/images/polish.png';
import SpanishFlag from '@/assets/images/spanish.png';
import GermanFlag from '@/assets/images/german.png';
import FrenchFlag from '@/assets/images/french.png';
import ItalianFlag from '@/assets/images/italian.png';
import EnglishFlag from '@/assets/images/english.png';

export interface Language {
  code: string;
  label: string;
  flag: any; // Image source
}

export const Languages: Language[] = [
  { code: 'EN', label: 'English', flag: EnglishFlag },
  { code: 'PL', label: 'Polish', flag: PolishFlag },
  { code: 'ES', label: 'Spanish', flag: SpanishFlag },
  { code: 'DE', label: 'German', flag: GermanFlag },
  { code: 'FR', label: 'French', flag: FrenchFlag },
  { code: 'IT', label: 'Italian', flag: ItalianFlag },
];