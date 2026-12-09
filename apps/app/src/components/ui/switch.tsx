import * as React from "react";
import * as SwitchPrimitives from "@radix-ui/react-switch";

import { cn } from "@/lib/utils";

const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root>
>(({ className, ...props }, ref) => (
  <SwitchPrimitives.Root
    className={cn(
      // D982Y : le dessin de l’interrupteur unique (`Interrupteur`, maquette `K.sw`) : 38 × 22 à la souris, 44 × 26 au doigt avec une
      // zone de toucher de 44 px ; éteint discret en clair comme en sombre (`--sw-eteint`, rond `--sw-rond-eteint`), rond qui glisse
      // avec le ressort vif. Radix, rôles et noms inchangés.
      "peer relative inline-flex h-[22px] w-[38px] shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors data-[state=checked]:bg-primary data-[state=unchecked]:bg-[hsl(var(--sw-eteint))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 after:absolute after:inset-x-[-3px] after:inset-y-[-11px] after:content-[''] [@media(pointer:coarse)]:h-[26px] [@media(pointer:coarse)]:w-[44px] [@media(pointer:coarse)]:after:inset-y-[-9px]",
      className,
    )}
    {...props}
    ref={ref}
  >
    <SwitchPrimitives.Thumb
      className={cn(
        "pointer-events-none block h-[18px] w-[18px] rounded-full shadow-[0_1px_3px_rgb(15_23_42/0.3)] ring-0 transition-[transform,background-color] duration-[var(--relay-spring-vif-dur,350ms)] ease-[var(--relay-spring-vif,ease-out)] data-[state=checked]:translate-x-4 data-[state=checked]:bg-white data-[state=unchecked]:translate-x-0 data-[state=unchecked]:bg-[hsl(var(--sw-rond-eteint))] [@media(pointer:coarse)]:h-[22px] [@media(pointer:coarse)]:w-[22px] [@media(pointer:coarse)]:data-[state=checked]:translate-x-[18px]",
      )}
    />
  </SwitchPrimitives.Root>
));
Switch.displayName = SwitchPrimitives.Root.displayName;

export { Switch };
