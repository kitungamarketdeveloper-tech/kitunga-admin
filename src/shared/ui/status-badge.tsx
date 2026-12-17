export type StatusTone="neutral"|"success"|"warning"|"danger"|"info";
export function StatusBadge({label,tone="neutral"}:{label:string;tone?:StatusTone}){
 return <span data-slot="status-badge" data-tone={tone}>{label}</span>;
}
