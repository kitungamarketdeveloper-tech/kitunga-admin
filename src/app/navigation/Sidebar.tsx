import { groups, section, allowed } from "./routes";
export function Sidebar({
  active,
  open,
  close,
  can,
}: {
  active: string;
  open: boolean;
  close: () => void;
  can: (p: string) => boolean;
}) {
  return (
    <nav id="admin-nav" aria-label="Navigation principale" data-open={open}>
      {groups.filter(group => group.items.some(([id])=>allowed(id,can))).map((group) => (
        <div key={group.label}>
          <strong>{group.label}</strong>
          {group.items.filter(([id])=>allowed(id,can)).map(([id, label, Icon]) => (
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
