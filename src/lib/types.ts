import type { Provider } from "../store/settings";

export interface ResultBatch {
  id: number;
  label: string;
  provider: Provider;
  images: string[];
  createdAt: number;
}
