import { useRef, type ReactNode } from "react";
import * as Primitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Button } from "./button";
import { cn } from "./utils";
export function Drawer({title,description,busy=false,close,className,children}:{
 title:string;description:string;busy?:boolean;close:()=>void;className?:string;children:ReactNode;
}){
 const returnFocus=useRef<HTMLElement|null>(null);
 return <Primitive.Root open onOpenChange={open=>{if(!open&&!busy)close();}}>
  <Primitive.Portal>
   <Primitive.Overlay data-slot="drawer-overlay"/>
   <Primitive.Content data-slot="drawer-content" className={cn("admin-drawer",className)} aria-busy={busy}
    onOpenAutoFocus={()=>{returnFocus.current=document.activeElement instanceof HTMLElement?document.activeElement:null;}}
    onCloseAutoFocus={e=>{if(returnFocus.current?.isConnected){e.preventDefault();returnFocus.current.focus();}}}
    onEscapeKeyDown={e=>{if(busy)e.preventDefault();}} onInteractOutside={e=>{if(busy)e.preventDefault();}}>
    <div data-slot="drawer-header">
     <div><Primitive.Title>{title}</Primitive.Title><Primitive.Description>{description}</Primitive.Description></div>
     <Button type="button" variant="ghost" size="icon" aria-label="Fermer le panneau" disabled={busy} onClick={close}><X aria-hidden/></Button>
    </div>
    <div data-slot="drawer-body">{children}</div>
   </Primitive.Content>
  </Primitive.Portal>
 </Primitive.Root>;
}
