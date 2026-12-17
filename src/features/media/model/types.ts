export const labels = {
  CATEGORY: "Catégorie",
  BANNER: "Bannière",
  OPERATOR_LOGO: "Logo Mobile Money",
  PROFILE: "Photo de profil",
};
export type Kind = keyof typeof labels;
export type Asset = {
  id: string;
  purpose: Kind;
  url: string;
  size: number;
  uses: number;
  createdAt: string;
  mime: string;
};
export type Target = {
  id: string;
  name: string;
  body: object;
  path: string;
  current?: string;
};
