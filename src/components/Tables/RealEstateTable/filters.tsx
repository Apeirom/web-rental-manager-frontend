import React from 'react';
import { Input } from 'antd';
import {
    AdvancedFilterField,
    TableAdvancedFilters
} from 'components/common/TableAdvancedFilters';

export interface RealEstateAdvancedFiltersState {
    name: string;
    cnpj: string;
    address: string;
    phone: string;
}

export const INITIAL_REAL_ESTATE_ADVANCED_FILTERS: RealEstateAdvancedFiltersState =
    {
        name: '',
        cnpj: '',
        address: '',
        phone: ''
    };

interface RealEstateTableFiltersProps {
    isOpen: boolean;
    draftFilters: RealEstateAdvancedFiltersState;
    onChange: React.Dispatch<
        React.SetStateAction<RealEstateAdvancedFiltersState>
    >;
    onApply: () => void;
    onClear: () => void;
}

export const RealEstateTableFilters: React.FC<RealEstateTableFiltersProps> = ({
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
                    placeholder="Nome da imobiliária"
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
            <AdvancedFilterField label="CNPJ">
                <Input
                    placeholder="CNPJ da imobiliária"
                    allowClear
                    value={draftFilters.cnpj}
                    onChange={(e) =>
                        onChange((prev) => ({
                            ...prev,
                            cnpj: e.target.value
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
            <AdvancedFilterField label="Telefone">
                <Input
                    placeholder="DDD e número"
                    allowClear
                    value={draftFilters.phone}
                    onChange={(e) =>
                        onChange((prev) => ({
                            ...prev,
                            phone: e.target.value
                        }))
                    }
                />
            </AdvancedFilterField>
        </TableAdvancedFilters>
    );
};
