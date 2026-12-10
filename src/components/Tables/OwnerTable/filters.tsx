import React from 'react';
import { Input } from 'antd';
import {
    AdvancedFilterField,
    TableAdvancedFilters
} from 'components/common/TableAdvancedFilters';

export interface OwnerAdvancedFiltersState {
    name: string;
    document_number: string;
    property_name: string;
    property_address: string;
}

export const INITIAL_OWNER_ADVANCED_FILTERS: OwnerAdvancedFiltersState = {
    name: '',
    document_number: '',
    property_name: '',
    property_address: ''
};

interface OwnerTableFiltersProps {
    isOpen: boolean;
    draftFilters: OwnerAdvancedFiltersState;
    onChange: React.Dispatch<React.SetStateAction<OwnerAdvancedFiltersState>>;
    onApply: () => void;
    onClear: () => void;
}

export const OwnerTableFilters: React.FC<OwnerTableFiltersProps> = ({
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
            <AdvancedFilterField label="Nome">
                <Input
                    placeholder="Nome do proprietário"
                    allowClear
                    value={draftFilters.name}
                    onChange={(e) =>
                        onChange((prev) => ({
                            ...prev,
                            name: e.target.value
                        }))
                    }
                />
            </AdvancedFilterField>
            <AdvancedFilterField label="CPF / CNPJ">
                <Input
                    placeholder="Número do documento"
                    allowClear
                    value={draftFilters.document_number}
                    onChange={(e) =>
                        onChange((prev) => ({
                            ...prev,
                            document_number: e.target.value
                        }))
                    }
                />
            </AdvancedFilterField>
            <AdvancedFilterField label="Imóvel (via participação)">
                <Input
                    placeholder="Nome do imóvel"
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
            <AdvancedFilterField label="Endereço do Imóvel">
                <Input
                    placeholder="Rua, número ou bairro"
                    allowClear
                    value={draftFilters.property_address}
                    onChange={(e) =>
                        onChange((prev) => ({
                            ...prev,
                            property_address: e.target.value
                        }))
                    }
                />
            </AdvancedFilterField>
        </TableAdvancedFilters>
    );
};
