import { useState } from 'react';
import { Check, ChevronsUpDown, Loader2, Plus, Search } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@project/components/ui/popover';
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from '@project/components/ui/command';
import { cn } from '@project/components/lib/utils';

type Item = { id: string; label: string; detail?: string };

export function SearchCombobox({ items, value, onChange, onAdd, placeholder, searchPlaceholder, invalid, allowClear }: {
  items: Item[];
  value: string;
  onChange: (item: Item | null) => void;
  onAdd?: (name: string) => Promise<void>;
  placeholder: string;
  searchPlaceholder: string;
  invalid?: boolean;
  allowClear?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [adding, setAdding] = useState(false);
  const term = q.trim().toLowerCase();
  const filtered = (term ? items.filter(i => i.label.toLowerCase().includes(term)) : items).slice(0, 60);
  const exact = items.some(i => i.label.toLowerCase() === term);

  const add = async () => {
    if (!onAdd) return;
    setAdding(true);
    try { await onAdd(q.trim()); setOpen(false); setQ(''); } finally { setAdding(false); }
  };

  return (
    <Popover open={open} onOpenChange={o => { setOpen(o); if (!o) setQ(''); }}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" role="combobox"
          className={cn('h-11 w-full justify-between bg-card font-normal', !value && 'text-muted-foreground', invalid && 'border-destructive')}>
          <span className="flex min-w-0 items-center gap-2">
            <Search className="h-4 w-4 shrink-0 opacity-50" />
            <span className="truncate">{value || placeholder}</span>
          </span>
          <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] min-w-[260px] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput placeholder={searchPlaceholder} value={q} onValueChange={setQ} />
          <CommandList>
            <CommandGroup>
              {allowClear && value && (
                <CommandItem value="__clear" onSelect={() => { onChange(null); setOpen(false); }}>
                  <span className="text-muted-foreground">Semua (hapus pilihan)</span>
                </CommandItem>
              )}
              {filtered.map(item => (
                <CommandItem key={item.id} value={item.id} onSelect={() => { onChange(item); setOpen(false); setQ(''); }}>
                  <Check className={cn('mr-2 h-4 w-4', value === item.label ? 'opacity-100' : 'opacity-0')} />
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.detail && <span className="ml-2 text-xs text-muted-foreground">{item.detail}</span>}
                </CommandItem>
              ))}
              {filtered.length === 0 && !onAdd && <p className="py-6 text-center text-sm text-muted-foreground">Tidak ditemukan.</p>}
              {onAdd && term && !exact && (
                <CommandItem value="__add" onSelect={add} disabled={adding} className="text-primary">
                  {adding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                  Tambah baru: <b className="ml-1 truncate">{q.trim()}</b>
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
