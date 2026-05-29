export interface Card {
    id: number;
    pairId: number;
    content: string; // URL for image or Unicode for emoji
    type: 'image' | 'emoji';
    isFlipped: boolean;
    isMatched: boolean;
}