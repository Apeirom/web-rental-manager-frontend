import React from 'react';
import { Input } from 'antd';
import {
    AdvancedFilterField,
    TableAdvancedFilters
} from 'components/common/TableAdvancedFilters';
import {
    FullWidthInputNumber,
    FullWidthSelect
} from 'components/common/TableAdvancedFilters/styles';
import { MONTH_OPTIONS } from 'constants/filters';

export interface ExtractAdvancedFiltersState {
    tenant_name: string;
    owner_name: string;
    real_estate_name: string;
    property_name: string;
    property_address: string;
    room_name: string;
    month_ref?: number;
    year_ref?: number;
}

export const INITIAL_EXTRACT_ADVANCED_FILTERS: ExtractAdvancedFiltersState = {
    tenant_name: '',
    owner_name: '',
    real_estate_name: '',
    property_name: '',
    property_address: '',
    room_name: '',
    month_ref: undefined,
    year_ref: undefined
};

interface ExtractTableFiltersProps {
    isOpen: boolean;
    draftFilters: ExtractAdvancedFiltersState;
    onChange: React.Dispatch<React.SetStateAction<ExtractAdvancedFiltersState>>;
    onApply: () => void;
    onClear: () => void;
}

export const ExtractTableFilters: React.FC<ExtractTableFiltersProps> = ({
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
            <AdvancedFilterField label="Inquilino">
                <Input
                    placeholder="Nome do inquilino"
                    allowClear
                    value={draftFilters.tenant_name}
                    onChange={(e) =>
                        onChange((prev) => ({
                            ...prev,
                            tenant_name: e.target.value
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
            <AdvancedFilterField label="Imobiliária">
                <Input
                    placeholder="Nome da imobiliária"
                    allowClear
                    value={draftFilters.real_estate_name}
                    onChange={(e) =>
                        onChange((prev) => ({
                            ...prev,
                            real_estate_name: e.target.value
                        }))
                    }
                />
            </AdvancedFilterField>
            <AdvancedFilterField label="Nome do Imóvel">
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
            <AdvancedFilterField label="Quarto / Unidade">
                <Input
                    placeholder="Ex: Quarto 101"
                    allowClear
                    value={draftFilters.room_name}
                    onChange={(e) =>
                        onChange((prev) => ({
                            ...prev,
                            room_name: e.target.value
                        }))
                    }
                />
            </AdvancedFilterField>
            <AdvancedFilterField label="Mês de Referência">
                <FullWidthSelect
                    placeholder="Selecione o mês"
                    allowClear
                    value={draftFilters.month_ref}
                    options={MONTH_OPTIONS}
                    onChange={(val) =>
                        onChange((prev) => ({
                            ...prev,
                            month_ref: typeof val === 'number' ? val : undefined
                        }))
                    }
                />
            </AdvancedFilterField>
            <AdvancedFilterField label="Ano de Referência">
                <FullWidthInputNumber
                    placeholder="Ex: 2026"
                    min={1900}
                    max={2100}
                    precision={0}
                    value={draftFilters.year_ref}
                    onChange={(val) =>
                        onChange((prev) => ({
                            ...prev,
                            year_ref: typeof val === 'number' ? val : undefined
                        }))
                    }
                />
            </AdvancedFilterField>
        </TableAdvancedFilters>
    );
};
