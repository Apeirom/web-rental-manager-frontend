import React from 'react';
import { Input } from 'antd';
import {
    AdvancedFilterField,
    TableAdvancedFilters
} from 'components/common/TableAdvancedFilters';

export interface PropertyAdvancedFiltersState {
    property_name: string;
    address: string;
    owner_name: string;
}

export const INITIAL_PROPERTY_ADVANCED_FILTERS: PropertyAdvancedFiltersState = {
    property_name: '',
    address: '',
    owner_name: ''
};

interface PropertyTableFiltersProps {
    isOpen: boolean;
    draftFilters: PropertyAdvancedFiltersState;
    onChange: React.Dispatch<
        React.SetStateAction<PropertyAdvancedFiltersState>
    >;
    onApply: () => void;
    onClear: () => void;
}

export const PropertyTableFilters: React.FC<PropertyTableFiltersProps> = ({
    isOpen,
    draftFilters,
    onChange,
    onApply,
    onClear
}) => {
    return (
        <TableAdvancedFilters
            isOpen={isOpen}
            onApply={onApply}
            onClear={onClear}
        >
            <AdvancedFilterField label="Nome do Imóvel">
                <Input
                    placeholder="Identificação do imóvel"
                    allowClear
                    value={draftFilters.property_name}
                    onChange={(e) =>
                        onChange((prev) => ({
                            ...prev,
                            property_name: e.target.value
                        }))
                    }
                />
            </AdvancedFilterField>
            <AdvancedFilterField label="Endereço">
                <Input
                    placeholder="Rua, número ou bairro"
                    allowClear
                    value={draftFilters.address}
                    onChange={(e) =>
                        onChange((prev) => ({
                            ...prev,
                            address: e.target.value
                        }))
                    }
                />
            </AdvancedFilterField>
            <AdvancedFilterField label="Proprietário">
                <Input
                    placeholder="Nome do proprietário"
                    allowClear
                    value={draftFilters.owner_name}
                    onChange={(e) =>
                        onChange((prev) => ({
                            ...prev,
                            owner_name: e.target.value
                        }))
                    }
                />
            </AdvancedFilterField>
        </TableAdvancedFilters>
    );
};
