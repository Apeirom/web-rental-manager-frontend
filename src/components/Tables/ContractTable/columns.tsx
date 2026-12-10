import React from 'react';
import { Button, Space, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { IContract } from 'interfaces/contract';
import { formatBRL } from 'utils/formatters';
import {
    EditActionIcon,
    InfoStack,
    PdfActionIcon,
    ViewActionIcon
} from '../sharedStyles';

interface ContractColumnsActions {
    onView: (contract: IContract) => void;
    onEdit: (contract: IContract) => void;
}

const formatPropertyAndRoom = (
    propertyName: string,
    roomName?: string | null
): string => {
    return roomName ? `${propertyName} — ${roomName}` : propertyName;
};

export const getContractColumns = ({
    onView,
    onEdit
}: ContractColumnsActions): ColumnsType<IContract> => [
    {
        title: 'Inquilino / Imóvel',
        key: 'tenant_property',
        sorter: (a, b) => a.tenant.name.localeCompare(b.tenant.name),
        render: (_, record) => (
            <InfoStack>
                <span className="primary-text">{record.tenant.name}</span>
                <span className="secondary-text">
                    {formatPropertyAndRoom(
                        record.property.property_name,
                        record.room_name
                    )}
                </span>
            </InfoStack>
        )
    },
    {
        title: 'Imobiliária / Proprietário',
        key: 'real_estate_owner',
        render: (_, record) => {
            const owners = record.property.equity_participations
                .map((participation) => participation.owner.name)
                .join(', ');
            return (
                <InfoStack>
                    <span className="primary-text">
                        {record.real_estate
                            ? record.real_estate.name
                            : 'Locação Direta'}
                    </span>
                    <span className="secondary-text">
                        {owners || 'Sem proprietário cadastrado'}
                    </span>
                </InfoStack>
            );
        }
    },
    {
        title: 'Aluguel',
        dataIndex: 'rent_amount',
        key: 'rent_amount',
        render: (value: number) => formatBRL(value)
    },
    {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        render: (status: string) => (
            <Tag color={status === 'active' ? 'green' : 'red'}>
                {status === 'active' ? 'Ativo' : 'Inativo'}
            </Tag>
        )
    },
    {
        title: 'Doc',
        dataIndex: 'file_path',
        key: 'document',
        align: 'center',
        render: (path?: string | null) =>
            path ? (
                <Tooltip title="Ver Contrato PDF">
                    <a href={path} target="_blank" rel="noreferrer">
                        <PdfActionIcon />
                    </a>
                </Tooltip>
            ) : (
                '-'
            )
    },
    {
        title: 'Ações',
        key: 'actions',
        align: 'right',
        render: (_, record) => (
            <Space>
                <Tooltip title="Visualizar Contrato">
                    <Button
                        type="text"
                        icon={<ViewActionIcon />}
                        onClick={() => onView(record)}
                    />
                </Tooltip>
                <Tooltip title="Editar Contrato">
                    <Button
                        type="text"
                        icon={<EditActionIcon />}
                        onClick={() => onEdit(record)}
                    />
                </Tooltip>
            </Space>
        )
    }
];
