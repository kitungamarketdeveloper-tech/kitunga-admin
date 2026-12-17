import { badges, type Category } from "../model/audit";
export function Badge({ category }: { category: Category }) {
  return <span className={"au-badge " + category}>{badges[category]}</span>;
}
