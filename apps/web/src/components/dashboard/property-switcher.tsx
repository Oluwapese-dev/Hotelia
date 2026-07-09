'use client'

import * as React from 'react'
import { Check, ChevronsUpDown, Building } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { setActiveProperty } from '@/app/dashboard/actions'

interface Property {
  id: string
  name: string
}

interface PropertySwitcherProps {
  properties: Property[]
  activePropertyId?: string
}

export function PropertySwitcher({ properties, activePropertyId }: PropertySwitcherProps) {
  const [open, setOpen] = React.useState(false)
  const [isPending, startTransition] = React.useTransition()

  // If no properties, don't render
  if (!properties || properties.length === 0) return null

  // Find the active property, or default to the first one
  const activeProperty = properties.find((p) => p.id === activePropertyId) || properties[0]

  const handleSelect = (propertyId: string) => {
    setOpen(false)
    if (propertyId === activeProperty.id) return
    startTransition(() => {
      setActiveProperty(propertyId)
    })
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-[200px] justify-between bg-zinc-900 border-zinc-800 text-zinc-100 hover:bg-zinc-800 hover:text-white"
          disabled={isPending}
        >
          <div className="flex items-center truncate">
            <Building className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <span className="truncate">{activeProperty?.name || "Select property..."}</span>
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0 border-zinc-800 bg-zinc-900">
        <Command className="bg-transparent text-zinc-100">
          <CommandInput placeholder="Search property..." className="text-zinc-100" />
          <CommandList>
            <CommandEmpty>No property found.</CommandEmpty>
            <CommandGroup>
              {properties.map((property) => (
                <CommandItem
                  key={property.id}
                  value={property.name}
                  onSelect={() => handleSelect(property.id)}
                  className="text-zinc-100 aria-selected:bg-zinc-800 aria-selected:text-white"
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      activeProperty.id === property.id ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {property.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
