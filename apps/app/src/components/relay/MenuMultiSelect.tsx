import {useEffect,useState} from 'react';
import {Check, ChevronDown} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger} from '@/components/ui/dropdown-menu';

/** Multi-select menu: empty selection means « all ». */
export function MenuMultiSelect({
  label,
  values,
  options,
  onChange,
  disabled,
  allLabel = 'Tous',
}: {
  label: string;
  values: string[];
  options: {value: string; label: string}[];
  onChange: (values: string[]) => void;
  disabled?: boolean;
  allLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.filter((option) => values.includes(option.value));
  const trigger =
    values.length === 0
      ? allLabel
      : values.length === 1
        ? (selected[0]?.label ?? '1 cabinet')
        : `${values.length} cabinets`;
  const toggle = (id: string) => {
    onChange(values.includes(id) ? values.filter((value) => value !== id) : [...values, id]);
  };
  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);
  return (
    <div className="min-w-[12rem] flex-1">
      <p className="text-sm font-medium">{label}</p>
      <DropdownMenu open={open} onOpenChange={(next) => {if (!disabled) setOpen(next);}} modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            aria-label={label}
            className="mt-1 h-11 w-full justify-between gap-2 rounded-lg px-3 font-normal"
          >
            <span className="min-w-0 truncate">{trigger}</span>
            <ChevronDown size={16} className="shrink-0 text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" sideOffset={8} className="z-50 max-h-64 min-w-[var(--radix-dropdown-menu-trigger-width)] overflow-y-auto">
          <DropdownMenuItem
            className="min-h-10 gap-2"
            onSelect={(event) => {
              event.preventDefault();
              onChange([]);
            }}
          >
            <span className="flex h-4 w-4 items-center justify-center">{values.length === 0 ? <Check size={14} /> : null}</span>
            {allLabel}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {options.map((option) => (
            <DropdownMenuCheckboxItem
              key={option.value}
              className="min-h-10"
              checked={values.includes(option.value)}
              onCheckedChange={() => toggle(option.value)}
              onSelect={(event) => event.preventDefault()}
            >
              {option.label}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
