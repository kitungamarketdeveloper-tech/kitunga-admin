import type { ComponentType } from "react";
export type Picker = ComponentType<{
  value?: string;
  onChange: (id?: string) => void;
}>;
