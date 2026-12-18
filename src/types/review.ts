export interface Review {
  readonly id: string;
  readonly exerciseId: string;
  readonly author: string;
  readonly rating: number;
  readonly comment: string;
  readonly createdAt: string;
}
