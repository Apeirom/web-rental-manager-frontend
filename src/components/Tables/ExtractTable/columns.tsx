import React from 'react';
import { Button, Space, Table, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { IExtract } from 'interfaces/extract';
import { IExtractBatch } from 'interfaces/extract_batch';
import { IProperty } from 'interfaces/property';
import { formatBRL, formatDate } from 'utils/formatters';
import {
    BatchFolderIcon,
    EditActionIcon,
    ExpandedTableWrapper,
    InfoStack,
    MoneyText,
    PdfActionIcon,
    ReconcileActionIcon,
    ViewActionIcon
} from './styles';

const getPropertyOwnerNames = (property: IProperty): string => {
    const ownerNames = property.equity_participations.map(
        (participation) => participation.owner.name
    );
    return ownerNames.length
        ? ownerNames.join(', ')
        : 'Sem proprietário cadastrado';
};

const formatPropertyAndRoom = (
    propertyName: string,
    roomName?: string | null
): string => {
    return roomName ? `${propertyName} — ${roomName}` : propertyName;
};

interface ExtractColumnsActions {
    onView: (record: IExtractBatch) => void;
    onEdit: (record: IExtractBatch) => void;
    onReconcile: (record: IExtractBatch) => void;
}

export const getExtractBatchColumns = ({
    onView,
    onEdit,
    onReconcile
}: ExtractColumnsActions): ColumnsType<IExtractBatch> => [
    {
        title: 'Inquilino / Imóvel',
        key: 'contracts',
        render: (_, record) => {
            const count = record.extracts.length;
            if (count === 1) {
                const { contract } = record.extracts[0];
                return (
                    <InfoStack>
                        <span className="primary-text">
                            {contract.tenant.name}
                        </span>
                        <span className="secondary-text">
                            {formatPropertyAndRoom(
                                contract.property.property_name,
                                contract.room_name
                            )}
                        </span>
                    </InfoStack>
                );
            }
            const tenantPreview = record.extracts
                .map((ext) => ext.contract.tenant.name)
                .slice(0, 2)
                .join(', ');
            const suffix = count > 2 ? ` +${count - 2}` : '';
            return (
                <InfoStack>
                    <span className="primary-text">
                        <BatchFolderIcon />
                        Lote Múltiplo ({count})
                    </span>
                    <span className="secondary-text">
                        {tenantPreview}
                        {suffix}
                    </span>
                </InfoStack>
            );
        }
    },
    {
        title: 'Imobiliária / Proprietário',
        key: 'real_estate_owner',
        render: (_, record) => {
            if (record.extracts.length === 0) return '-';
            if (record.extracts.length === 1) {
                const { contract } = record.extracts[0];
                return (
                    <InfoStack>
                        <span className="primary-text">
                            {contract.real_estate
                                ? contract.real_estate.name
                                : 'Locação Direta'}
                        </span>
                        <span className="secondary-text">
                            {getPropertyOwnerNames(contract.property)}
                        </span>
                    </InfoStack>
                );
            }
            const uniqueRealEstates = Array.from(
                new Set(
                    record.extracts.map((ext) =>
                        ext.contract.real_estate
                            ? ext.contract.real_estate.name
                            : 'Locação Direta'
                    )
                )
            );
            return (
                <InfoStack>
                    <span className="primary-text">
                        {uniqueRealEstates.join(', ')}
                    </span>
                    <span className="secondary-text">
                        Expanda para detalhes por contrato
                    </span>
                </InfoStack>
            );
        }
    },
    {
        title: 'Ref.',
        key: 'reference',
        render: (_, record) => {
            if (record.extracts.length === 0) return '-';
            const uniqueRefs = Array.from(
                new Set(
                    record.extracts.map(
                        (ext) =>
                            `${String(ext.month_ref).padStart(2, '0')}/${
                                ext.year_ref
                            }`
                    )
                )
            );
            return uniqueRefs.join(', ');
        }
    },
    {
        title: 'Data Repasse',
        dataIndex: 'transfer_date',
        key: 'transfer_date',
        render: (transferDate?: string | null) =>
            transferDate ? formatDate(transferDate) : '-'
    },
    {
        title: 'Líquido Total',
        dataIndex: 'total_net_transfer',
        key: 'total_net_transfer',
        render: (val: number) => (
            <MoneyText $variant="positive">{formatBRL(val || 0)}</MoneyText>
        )
    },
    {
        title: 'Status',
        key: 'status',
        render: (_, record) => {
            const isReconciled = record.status === 'linked';
            return (
                <Tag
                    color={isReconciled ? 'success' : 'warning'}
                    icon={
                        isReconciled ? (
                            <CheckCircleOutlined />
                        ) : (
                            <ClockCircleOutlined />
                        )
                    }
                >
                    {isReconciled ? 'Conciliado' : 'Pendente'}
                </Tag>
            );
        }
    },
    {
        title: 'Doc',
        dataIndex: 'file_path',
        key: 'receipt',
        align: 'center',
        render: (path?: string) =>
            path ? (
                <Tooltip title="Ver Comprovante">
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
        render: (_, record) => {
            const isReconciled = record.status === 'linked';
            return (
                <Space>
                    <Tooltip title="Visualizar Extrato">
                        <Button
                            type="text"
                            icon={<ViewActionIcon />}
                            onClick={() => onView(record)}
                        />
                    </Tooltip>
                    <Tooltip
                        title={
                            isReconciled
                                ? 'Ver Pagamento Vinculado'
                                : 'Conciliar Pagamento'
                        }
                    >
                        <Button
                            type={isReconciled ? 'text' : 'primary'}
                            ghost={isReconciled}
                            icon={
                                <ReconcileActionIcon
                                    $isReconciled={isReconciled}
                                />
                            }
                            onClick={() => onReconcile(record)}
                        />
                    </Tooltip>
                    <Tooltip title="Editar Lote">
                        <Button
                            type="text"
                            icon={<EditActionIcon />}
                            onClick={() => onEdit(record)}
                        />
                    </Tooltip>
                </Space>
            );
        }
    }
];

export const renderExpandedExtracts = (batch: IExtractBatch) => {
    const subColumns: ColumnsType<IExtract> = [
        {
            title: 'Inquilino / Imóvel',
            key: 'tenant_property',
            render: (_, record) => (
                <InfoStack>
                    <span className="primary-text">
                        {record.contract.tenant.name}
                    </span>
                    <span className="secondary-text">
                        {formatPropertyAndRoom(
                            record.contract.property.property_name,
                            record.contract.room_name
                        )}
                    </span>
                </InfoStack>
            )
        },
        {
            title: 'Imobiliária / Proprietário',
            key: 'real_estate_owner',
            render: (_, record) => (
                <InfoStack>
                    <span className="primary-text">
                        {record.contract.real_estate
                            ? record.contract.real_estate.name
                            : 'Locação Direta'}
                    </span>
                    <span className="secondary-text">
                        {getPropertyOwnerNames(record.contract.property)}
                    </span>
                </InfoStack>
            )
        },
        {
            title: 'Ref.',
            key: 'ref',
            render: (_, record) =>
                `${String(record.month_ref).padStart(2, '0')}/${
                    record.year_ref
                }`
        },
        {
            title: 'Repasse Líquido',
            dataIndex: 'net_transfer',
            key: 'net_transfer',
            align: 'right',
            render: (val: number) => (
                <MoneyText $variant="neutral">{formatBRL(val || 0)}</MoneyText>
            )
        }
    ];

    return (
        <ExpandedTableWrapper>
            <Table
                columns={subColumns}
                dataSource={batch.extracts}
                rowKey="key"
                pagination={false}
                size="small"
            />
        </ExpandedTableWrapper>
    );
};
