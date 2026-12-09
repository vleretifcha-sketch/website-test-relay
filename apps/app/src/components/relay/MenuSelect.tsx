import {Fragment,useEffect,useId,useState} from 'react';
import {ChevronDown} from 'lucide-react';
import {RemoveScroll} from 'react-remove-scroll';
import {Button} from '@/components/ui/button';
import {DropdownMenu, DropdownMenuItem, DropdownMenuLabel, DropdownMenuPortal, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger} from '@/components/ui/dropdown-menu';
import {Content as DropdownMenuPrimitiveContent} from '@radix-ui/react-dropdown-menu';
import {cn} from '@/lib/utils';
import {invalidControlClass, requiredLabelClass} from './requiredFields';

/** Custom dropdown replacing native &lt;select&gt; for cabinet / list choices. */
export function MenuSelect({
  label,
  value,
  options,
  onChange,
  disabled,
  placeholder = 'Choisir',
  triggerClassName,
  footerAction,
  required = false,
  invalid = false,
  describedBy,
}: {
  label: string;
  value: string;
  /** D400Y : `group` facultatif ; un en-tête est affiché quand il change entre deux options consécutives. */
  options: {value: string; label: string; group?: string}[];
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  triggerClassName?: string;
  footerAction?: {label: string; onSelect: () => void};
  /** D862Y : étoile rouge hors du nom accessible ; un bouton n’acceptant pas aria-required, « Obligatoire » passe en description. */
  required?: boolean;
  /** D862Y : choix à corriger — bordure et anneau rouges (data-invalid) ; `describedBy` relie le message affiché sous le menu. */
  invalid?: boolean;
  describedBy?: string;
}) {
  const [open, setOpen] = useState(false);
  const requiredId = useId();
  const selected = options.find((option) => option.value === value);
  const radioValue = value === '' ? '__empty__' : value;
  const description = [required ? requiredId : '', describedBy ?? ''].filter(Boolean).join(' ') || undefined;
  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);
  return (
    <div className="relay-menu-select min-w-[12rem] flex-1">
      <p className={cn('text-sm font-medium', required && requiredLabelClass)}>{label}</p>
      {required && <span id={requiredId} className="sr-only">Obligatoire</span>}
      <DropdownMenu open={open} onOpenChange={(next) => {if (!disabled) setOpen(next);}} modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            aria-label={label}
            aria-describedby={description}
            data-invalid={invalid || undefined}
            className={`mt-1 h-11 w-full justify-between gap-2 rounded-lg px-3 font-normal${triggerClassName?` ${triggerClassName}`:''}${invalid?` ${invalidControlClass}`:''}`}
          >
            <span className="min-w-0 truncate" title={selected?.label}>{selected?.label ?? placeholder}</span>
            <ChevronDown size={16} className="shrink-0 text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuPortal>
          <RemoveScroll allowPinchZoom forwardProps>
            <DropdownMenuPrimitiveContent
              align="start"
              sideOffset={8}
              className={cn(
                'z-[80] flex max-h-64 min-w-[var(--radix-dropdown-menu-trigger-width)] flex-col overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md',
                'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
                'data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
              )}
            >
              <div
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]"
                onWheel={(event) => event.stopPropagation()}
              >
                <DropdownMenuRadioGroup
                  value={radioValue}
                  onValueChange={(next) => {
                    setOpen(false);
                    onChange(next === '__empty__' ? '' : next);
                  }}
                >
                  {options.map((option, index) => (
                    <Fragment key={option.value || 'all'}>
                      {option.group && option.group !== options[index - 1]?.group && (
                        <DropdownMenuLabel className="px-2 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{option.group}</DropdownMenuLabel>
                      )}
                      <DropdownMenuRadioItem
                        value={option.value === '' ? '__empty__' : option.value}
                        className="min-h-10"
                      >
                        {option.label}
                      </DropdownMenuRadioItem>
                    </Fragment>
                  ))}
                </DropdownMenuRadioGroup>
              </div>
              {footerAction&&<>
                <DropdownMenuSeparator className="shrink-0" />
                <DropdownMenuItem
                  className="min-h-10 shrink-0 cursor-pointer font-medium text-primary focus:text-primary"
                  onSelect={(event) => {
                    event.preventDefault();
                    setOpen(false);
                    footerAction.onSelect();
                  }}
                >
                  {footerAction.label}
                </DropdownMenuItem>
              </>}
            </DropdownMenuPrimitiveContent>
          </RemoveScroll>
        </DropdownMenuPortal>
      </DropdownMenu>
    </div>
  );
}
