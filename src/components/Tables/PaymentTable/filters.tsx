import React from 'react';
import { Input } from 'antd';
import {
    AdvancedFilterField,
    TableAdvancedFilters
} from 'components/common/TableAdvancedFilters';
import { FullWidthInputNumber } from 'components/common/TableAdvancedFilters/styles';

export interface PaymentAdvancedFiltersState {
    min_amount?: number;
    max_amount?: number;
    tenant_name: string;
    owner_name: string;
    real_estate_name: string;
    property_name: string;
    property_address: string;
}

export const INITIAL_PAYMENT_ADVANCED_FILTERS: PaymentAdvancedFiltersState = {
    min_amount: undefined,
    max_amount: undefined,
    tenant_name: '',
    owner_name: '',
    real_estate_name: '',
    property_name: '',
    property_address: ''
};

interface PaymentTableFiltersProps {
    isOpen: boolean;
    draftFilters: PaymentAdvancedFiltersState;
    onChange: React.Dispatch<React.SetStateAction<PaymentAdvancedFiltersState>>;
    onApply: () => void;
    onClear: () => void;
}

export const PaymentTableFilters: React.FC<PaymentTableFiltersProps> = ({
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
            <AdvancedFilterField label="Valor Mínimo (R$)">
                <FullWidthInputNumber
                    placeholder="0,00"
                    min={0}
                    decimalSeparator=","
                    value={draftFilters.min_amount}
                    onChange={(val) =>
                        onChange((prev) => ({
                            ...prev,
                            min_amount:
                                typeof val === 'number' ? val : undefined
                        }))
                    }
                />
            </AdvancedFilterField>
            <AdvancedFilterField label="Valor Máximo (R$)">
                <FullWidthInputNumber
                    placeholder="0,00"
                    min={0}
                    decimalSeparator=","
                    value={draftFilters.max_amount}
                    onChange={(val) =>
                        onChange((prev) => ({
                            ...prev,
                            max_amount:
                                typeof val === 'number' ? val : undefined
                        }))
                    }
                />
            </AdvancedFilterField>
            <AdvancedFilterField label="Inquilino (extrato vinculado)">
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
            <AdvancedFilterField label="Proprietário (extrato vinculado)">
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
            <AdvancedFilterField label="Imobiliária (extrato vinculado)">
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
            <AdvancedFilterField label="Imóvel (extrato vinculado)">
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
            <AdvancedFilterField label="Endereço (extrato vinculado)">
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
