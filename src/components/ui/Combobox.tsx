"use client"

import { useState } from "react"
import { Check, ChevronsUpDown, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

export interface Option {
  label: string
  value: string
}

interface ComboboxProps {
  options: Option[]
  placeholder?: string
  emptyMessage?: string
  value?: string | null
  onChange: (value: string) => void
  className?: string
  disabled?: boolean
  isLoading?: boolean // This prop controls both spinners
}

export function Combobox({
  options,
  placeholder = "Sélectionner...",
  emptyMessage = "Aucun résultat trouvé.",
  value,
  onChange,
  className,
  disabled,
  isLoading = false,
}: ComboboxProps) {
  const [open, setOpen] = useState(false)

  const selected = options.find((opt) => opt.value === value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn("w-full justify-between font-normal", className)}
        >
          <span className="truncate text-left font-normal">
            {selected ? selected.label : placeholder}
          </span>
          
          {/* Spinner 1: In the button trigger. Disappears when isLoading is false */}
          {isLoading ? (
            <Loader2 className="ml-2 h-4 w-4 shrink-0 animate-spin opacity-50" />
          ) : (
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
        <Command>
          <CommandInput placeholder="Rechercher..." className="h-9" />
          <CommandList>
            {/* Spinner 2: In the dropdown list. Disappears when isLoading is false */}
            {isLoading ? (
              <div className="flex items-center justify-center py-6 text-sm text-muted-foreground">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              </div>
            ) : (
              <>
                <CommandEmpty>{emptyMessage}</CommandEmpty>
                <CommandGroup>
                  {options.map((option) => (
                    <CommandItem
                      key={option.value}
                      value={option.label}
                      keywords={[option.value, option.label]}
                      onSelect={() => {
                        onChange(option.value)
                        setOpen(false)
                      }}
                      className="font-normal"
                    >
                      <span className="truncate font-normal">{option.label}</span>
                      <Check
                        className={cn(
                          "ml-auto h-4 w-4 shrink-0",
                          option.value === value ? "opacity-100" : "opacity-0"
                        )}
                      />
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}








// "use client"

// import { useState } from "react"
// import { Check, ChevronsUpDown } from "lucide-react"
// import { Button } from "@/components/ui/button"
// import {
//   Command,
//   CommandEmpty,
//   CommandGroup,
//   CommandInput,
//   CommandItem,
//   CommandList,
// } from "@/components/ui/command"
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover"
// import { cn } from "@/lib/utils"

// export interface Option {
//   label: string
//   value: string
// }

// interface ComboboxProps {
//   options: Option[]
//   placeholder?: string
//   emptyMessage?: string
//   value?: string | null
//   onChange: (value: string) => void
//   className?: string
//   disabled?: boolean
// }

// export function Combobox({
//   options,
//   placeholder = "Select an option...",
//   emptyMessage = "No results found.",
//   value,
//   onChange,
//   className,
//   disabled
// }: ComboboxProps) {
//   const [open, setOpen] = useState(false)

//   const selected = options.find((opt) => opt.value === value)

//   return (
//     <Popover open={open} onOpenChange={setOpen}>
//       <PopoverTrigger asChild>
//         <Button
//           variant="outline"
//           role="combobox"
//           aria-expanded={open}
//           className={cn("w-full justify-between", className)}
//         >
//           <span className="truncate text-left">
//             {selected ? selected.label : placeholder}
//           </span>
//           <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
//         </Button>
//       </PopoverTrigger>

//       <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
//         <Command>
//           <CommandInput placeholder="Search..." className="h-9" disabled={disabled} />
//           <CommandList>
//             <CommandEmpty>{emptyMessage}</CommandEmpty>
//             <CommandGroup>
//               {options.map((option) => (
//                 <CommandItem
//                   key={option.value}
//                   // CORRECTION: Utiliser le label pour la recherche et ajouter keywords
//                   value={option.label}
//                   keywords={[option.value, option.label]}
//                   onSelect={() => {
//                     onChange(option.value)
//                     setOpen(false)
//                   }}
//                 >
//                   <span className="truncate">
//                     {option.label}
//                   </span>
//                   <Check
//                     className={cn(
//                       "ml-auto h-4 w-4 shrink-0",
//                       option.value === value ? "opacity-100" : "opacity-0"
//                     )}
//                   />
//                 </CommandItem>
//               ))}
//             </CommandGroup>
//           </CommandList>
//         </Command>
//       </PopoverContent>
//     </Popover>
//   )
// }