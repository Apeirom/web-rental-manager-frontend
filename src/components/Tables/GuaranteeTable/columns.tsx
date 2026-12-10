import React from 'react';
import { Button, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { GuaranteeTypeEnum, IGuarantee } from 'interfaces/guarantee';
import { formatBRL, formatDate } from 'utils/formatters';
import { EditActionIcon, MutedText } from '../sharedStyles';

interface GuaranteeColumnsActions {
    onEdit: (record: IGuarantee) => void;
}

const GUARANTEE_TAG_MAP: Record<
    GuaranteeTypeEnum,
    { label: string; color: string }
> = {
    deposit: { label: 'Caução', color: 'green' },
    guarantor: { label: 'Fiador', color: 'blue' },
    bail_insurance: { label: 'Seguro Fiança', color: 'purple' }
};

export const getGuaranteeColumns = ({
    onEdit
}: GuaranteeColumnsActions): ColumnsType<IGuarantee> => [
    {
        title: 'Tipo',
        dataIndex: 'type',
        key: 'type',
        width: 150,
        render: (type: GuaranteeTypeEnum) => {
            const config = GUARANTEE_TAG_MAP[type];
            return <Tag color={config.color}>{config.label}</Tag>;
        }
    },
    {
        title: 'Identificação / Referência',
        key: 'identification',
        render: (_, record) => {
            if (record.type === 'guarantor') {
                return <strong>{record.name}</strong>;
            }
            if (record.type === 'bail_insurance') {
                return <strong>{record.insurance_company}</strong>;
            }
            return <em>Depósito Caução</em>;
        }
    },
    {
        title: 'Valor / Documento',
        key: 'value_doc',
        render: (_, record) => {
            if (record.type === 'guarantor') return record.document_number;
            if (record.type === 'bail_insurance') {
                return formatBRL(record.value);
            }
            return formatBRL(record.amount);
        }
    },
    {
        title: 'Informação Adicional',
        key: 'extra_info',
        render: (_, record) => {
            if (record.type === 'bail_insurance') {
                return `Válido até: ${record.validity}`;
            }
            if (record.type === 'deposit') {
                const status = record.paid_in_cash
                    ? 'Dinheiro Vivo'
                    : 'Transferência/Boleto';
                const date = record.deposit_date
                    ? ` em ${formatDate(record.deposit_date)}`
                    : '';
                return (
                    <MutedText>
                        {status}
                        {date}
                    </MutedText>
                );
            }
            return '-';
        }
    },
    {
        title: 'Ações',
        key: 'actions',
        align: 'right',
        width: 100,
        render: (_, record) => (
            <Tooltip title="Editar">
                <Button
                    type="text"
                    icon={<EditActionIcon />}
                    onClick={() => onEdit(record)}
                />
            </Tooltip>
        )
    }
];
