import React from 'react';
import { Input } from 'antd';
import {
    AdvancedFilterField,
    TableAdvancedFilters
} from 'components/common/TableAdvancedFilters';

export interface GuaranteeAdvancedFiltersState {
    guarantor_name: string;
    guarantor_document_number: string;
    insurance_company: string;
}

export const INITIAL_GUARANTEE_ADVANCED_FILTERS: GuaranteeAdvancedFiltersState =
    {
        guarantor_name: '',
        guarantor_document_number: '',
        insurance_company: ''
    };

interface GuaranteeTableFiltersProps {
    isOpen: boolean;
    draftFilters: GuaranteeAdvancedFiltersState;
    onChange: React.Dispatch<
        React.SetStateAction<GuaranteeAdvancedFiltersState>
    >;
    onApply: () => void;
    onClear: () => void;
}

export const GuaranteeTableFilters: React.FC<GuaranteeTableFiltersProps> = ({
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
            <AdvancedFilterField label="Nome do Fiador">
                <Input
                    placeholder="Nome do fiador"
                    allowClear
                    value={draftFilters.guarantor_name}
                    onChange={(e) =>
                        onChange((prev) => ({
                            ...prev,
                            guarantor_name: e.target.value
                        }))
                    }
                />
            </AdvancedFilterField>
            <AdvancedFilterField label="CPF / CNPJ do Fiador">
                <Input
                    placeholder="Documento do fiador"
                    allowClear
                    value={draftFilters.guarantor_document_number}
                    onChange={(e) =>
                        onChange((prev) => ({
                            ...prev,
                            guarantor_document_number: e.target.value
                        }))
                    }
                />
            </AdvancedFilterField>
            <AdvancedFilterField label="Seguradora">
                <Input
                    placeholder="Nome da seguradora"
                    allowClear
                    value={draftFilters.insurance_company}
                    onChange={(e) =>
                        onChange((prev) => ({
                            ...prev,
                            insurance_company: e.target.value
                        }))
                    }
                />
            </AdvancedFilterField>
        </TableAdvancedFilters>
    );
};
