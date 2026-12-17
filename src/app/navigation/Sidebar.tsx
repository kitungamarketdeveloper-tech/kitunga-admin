import { groups, section } from "./routes";
export function Sidebar({
  active,
  open,
  close,
}: {
  active: string;
  open: boolean;
  close: () => void;
}) {
  return (
    <nav id="admin-nav" aria-label="Navigation principale" data-open={open}>
      {groups.map((group) => (
        <div key={group.label}>
          <strong>{group.label}</strong>
          {group.items.map(([id, label, Icon]) => (
            <a
              key={id}
              href={"#/" + id}
              aria-current={
                id === active
                  ? "page"
                  : id === section(active)
                    ? "location"
                    : undefined
              }
              onClick={close}
            >
              <Icon aria-hidden />
              {label}
            </a>
          ))}
        </div>
      ))}
      <div className="nav-foot">
        KITUNGA Market<small>Console d’administration</small>
      </div>
    </nav>
  );
}
