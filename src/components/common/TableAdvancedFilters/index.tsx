import React from 'react';
import { Button } from 'antd';
import {
    ClearOutlined,
    DownOutlined,
    FilterOutlined,
    SearchOutlined
} from '@ant-design/icons';
import {
    AccordionFooter,
    AccordionPanel,
    ActiveBadge,
    ChevronWrapper,
    FieldLabel,
    FieldsGrid,
    FieldWrapper,
    ToggleButton
} from './styles';

export type FilterValue = string | number | undefined | null;

export const countActiveFilters = (
    filters: Record<string, FilterValue>
): number => {
    let count = 0;
    const values = Object.values(filters);
    for (let index = 0; index < values.length; index += 1) {
        const value = values[index];
        if (typeof value === 'string') {
            if (value.trim().length > 0) {
                count += 1;
            }
        } else if (value !== undefined && value !== null) {
            count += 1;
        }
    }
    return count;
};

export const normalizeStringFilter = (value?: string): string | undefined => {
    if (!value) {
        return undefined;
    }
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
};

interface AdvancedFiltersToggleButtonProps {
    isOpen: boolean;
    activeCount: number;
    onToggle: () => void;
}

export const AdvancedFiltersToggleButton: React.FC<
    AdvancedFiltersToggleButtonProps
> = ({ isOpen, activeCount, onToggle }) => {
    return (
        <ToggleButton
            type="default"
            $isOpen={isOpen}
            $hasActive={activeCount > 0}
            onClick={onToggle}
            icon={<FilterOutlined />}
        >
            <span>Filtros avançados</span>
            {activeCount > 0 && <ActiveBadge>{activeCount}</ActiveBadge>}
            <ChevronWrapper $isOpen={isOpen}>
                <DownOutlined />
            </ChevronWrapper>
        </ToggleButton>
    );
};

interface AdvancedFilterFieldProps {
    label: string;
    children: React.ReactNode;
}

export const AdvancedFilterField: React.FC<AdvancedFilterFieldProps> = ({
    label,
    children
}) => {
    return (
        <FieldWrapper>
            <FieldLabel>{label}</FieldLabel>
            {children}
        </FieldWrapper>
    );
};

interface TableAdvancedFiltersProps {
    isOpen: boolean;
    onApply: () => void;
    onClear: () => void;
    children: React.ReactNode;
}

export const TableAdvancedFilters: React.FC<TableAdvancedFiltersProps> = ({
    isOpen,
    onApply,
    onClear,
    children
}) => {
    if (!isOpen) {
        return null;
    }

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            onApply();
        }
    };

    return (
        <AccordionPanel onKeyDown={handleKeyDown}>
            <FieldsGrid>{children}</FieldsGrid>
            <AccordionFooter>
                <Button icon={<ClearOutlined />} onClick={onClear}>
                    Limpar filtros
                </Button>
                <Button
                    type="primary"
                    icon={<SearchOutlined />}
                    onClick={onApply}
                >
                    Aplicar filtros
                </Button>
            </AccordionFooter>
        </AccordionPanel>
    );
};
