export type ReadingSlot =
  | "MORNING"
  | "AFTER_BREAKFAST"
  | "AFTER_LUNCH"
  | "AFTER_DINNER";

export interface Reading {
  id: string;
  userId: string;
  date: string;
  slot: ReadingSlot;
  value: number;
  createdAt: string;
  updatedAt: string;
}

export interface ReadingInput {
  date: string;
  slot: ReadingSlot;
  value: number;
}
