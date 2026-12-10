import React from 'react';
import { Input } from 'antd';
import {
    AdvancedFilterField,
    TableAdvancedFilters
} from 'components/common/TableAdvancedFilters';
import { FullWidthSelect } from 'components/common/TableAdvancedFilters/styles';
import { GUARANTEE_TYPE_OPTIONS } from 'constants/filters';

export interface ContractAdvancedFiltersState {
    tenant_name: string;
    owner_name: string;
    real_estate_name: string;
    property_name: string;
    property_address: string;
    room_name: string;
    guarantee_type?: string;
}

export const INITIAL_CONTRACT_ADVANCED_FILTERS: ContractAdvancedFiltersState = {
    tenant_name: '',
    owner_name: '',
    real_estate_name: '',
    property_name: '',
    property_address: '',
    room_name: '',
    guarantee_type: undefined
};

interface ContractTableFiltersProps {
    isOpen: boolean;
    draftFilters: ContractAdvancedFiltersState;
    onChange: React.Dispatch<
        React.SetStateAction<ContractAdvancedFiltersState>
    >;
    onApply: () => void;
    onClear: () => void;
}

export const ContractTableFilters: React.FC<ContractTableFiltersProps> = ({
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
            <AdvancedFilterField label="Tipo de Garantia">
                <FullWidthSelect
                    placeholder="Todos os tipos"
                    allowClear
                    value={draftFilters.guarantee_type}
                    options={GUARANTEE_TYPE_OPTIONS}
                    onChange={(val) =>
                        onChange((prev) => ({
                            ...prev,
                            guarantee_type:
                                typeof val === 'string' ? val : undefined
                        }))
                    }
                />
            </AdvancedFilterField>
        </TableAdvancedFilters>
    );
};
