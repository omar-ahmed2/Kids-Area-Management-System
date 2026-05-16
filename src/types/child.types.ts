export interface Child {
  id: string;
  name: string;
  age: number;
  parentName: string;
  parentPhone: string;  // Global unique identifier for cross-branch lookup
  notes: string;
  category?: string;    // Interest or activity level classification
  createdAt: string;
}
