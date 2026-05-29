export const EMOJI_CATEGORIES: Record<number, string[]> = {
  1: ['😀', '😂', '😍', '🥳', '🥺', '🧐', '😱', '🤪', '🤩', '😴', '😎', '🤢'], // Ekspresi
  2: ['🚗', '✈️', '🚢', '🚲', '🚁', '🚜', '🚀', '🏎️', '🛵', '🚆', '🛸', '🛶'], // Kendaraan
  3: ['🐶', '🐱', '🦁', '🐬', '🐧', '🦒', '🐘', '🐝', '🦊', '🦉', '🦋', '🦕'], // Hewan
  4: ['🍕', '🍔', '🍓', '🍦', '🍩', '🥑', '🍣', '🍿', '🍑', '🌮', '🥨', '🍪'], // Makanan
  5: ['⚽', '🏀', '🎾', '🏐', '🥊', '🥋', '⛸️', '🏂', '🎸', '🎮', '🎨', '🧩'], // Aktifitas
  6: ['🌳', '🌵', '🌊', '☀️', '🌈', '❄️', '🌋', '🌸', '🍂', '🍄', '🌙', '⭐'], // Alam
  7: ['💡', '💎', '📱', '⌚', '🔔', '🎁', '🏆', '🎨', '📸', '🔑', '🕯️', '📌'], // Benda
  8: ['🇮🇩', '🇺🇸', '🇯🇵', '🇬🇧', '🇫🇷', '🇰🇷', '🇩🇪', '🇧🇷', '🇦🇺', '🇨🇦', '🇮🇹', '🇪🇸'], // Bendera
  9: ['🏠', '🗼', '🎢', '⛲', '🕌', '🏦', '🚀', '🏝️', '🏨', '🏫', '🎡', '🌉'], // Bangunan
  10: ['❤️', '⚡', '🍀', '🔥', '💎', '🎲', '🎯', '🔮', '👽', '👑', '💣', '✨'] // Simbol/Misteri
};

export function getEmojisByLevel(level: number): string[] {
  // If level > 10, loop back or use level 10
  const categoryIndex = ((level - 1) % 10) + 1;
  return EMOJI_CATEGORIES[categoryIndex] || EMOJI_CATEGORIES[1];
}
