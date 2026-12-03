import React, { Fragment } from 'react';
import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
  Transition,
} from '@headlessui/react';
import { Check, ChevronDown } from 'lucide-react';
import { clsx } from 'clsx';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export const Select: React.FC<SelectProps> = ({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select option...',
  className,
  disabled = false,
}) => {
  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div className={clsx('w-full space-y-1.5', className)}>
      {label && (
        <label className="block text-xs uppercase tracking-wider font-medium text-zinc-300">
          {label}
        </label>
      )}
      <Listbox value={value} onChange={onChange} disabled={disabled}>
        <div className="relative">
          <ListboxButton className="relative w-full cursor-pointer rounded-sm bg-zinc-900/80 py-2.5 pl-3.5 pr-10 text-left border border-zinc-800 text-sm text-zinc-100 hover:border-zinc-700 focus:outline-none focus:ring-1 focus:ring-[#C9A96E] disabled:opacity-50 disabled:cursor-not-allowed">
            <span className="block truncate">
              {selectedOption ? selectedOption.label : placeholder}
            </span>
            <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
              <ChevronDown className="h-4 w-4 text-zinc-400" aria-hidden="true" />
            </span>
          </ListboxButton>
          <Transition
            as={Fragment}
            leave="transition ease-in duration-100"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <ListboxOptions className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-sm bg-zinc-900 border border-zinc-800 py-1 text-sm shadow-xl focus:outline-none">
              {options.map((option) => (
                <ListboxOption
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className={({ focus, selected }) =>
                    clsx(
                      'relative cursor-pointer select-none py-2 pl-9 pr-4 transition-colors',
                      focus ? 'bg-zinc-800 text-[#C9A96E]' : 'text-zinc-200',
                      selected && 'font-medium text-[#dfc491]'
                    )
                  }
                >
                  {({ selected }) => (
                    <>
                      <span className={clsx('block truncate', selected ? 'font-medium' : 'font-normal')}>
                        {option.label}
                      </span>
                      {selected && (
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-[#C9A96E]">
                          <Check className="h-4 w-4" aria-hidden="true" />
                        </span>
                      )}
                    </>
                  )}
                </ListboxOption>
              ))}
            </ListboxOptions>
          </Transition>
        </div>
      </Listbox>
    </div>
  );
};
