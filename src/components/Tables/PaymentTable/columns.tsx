import React from 'react';
import { Button, Space, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { IPayment } from 'interfaces/payment';
import { formatBRL, formatDate } from 'utils/formatters';
import { StyledEditIcon, StyledViewExtractIcon } from './styles';

interface PaymentColumnsActions {
    onViewExtract: (record: IPayment) => void;
    loadingExtractPaymentKey: string | null;
    onEdit: (record: IPayment) => void;
}

export const getPaymentColumns = ({
    onViewExtract,
    loadingExtractPaymentKey,
    onEdit
}: PaymentColumnsActions): ColumnsType<IPayment> => [
    {
        title: 'Data do Pagamento',
        dataIndex: 'payment_date',
        key: 'payment_date',
        render: (date: string) => formatDate(date)
    },
    {
        title: 'Valor Recebido',
        dataIndex: 'amount',
        key: 'amount',
        render: (val: number) => formatBRL(val)
    },
    {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        render: (status: string) => (
            <Tag
                color={status === 'linked' ? 'success' : 'warning'}
                icon={
                    status === 'linked' ? (
                        <CheckCircleOutlined />
                    ) : (
                        <ClockCircleOutlined />
                    )
                }
            >
                {status === 'linked' ? 'Conciliado' : 'Pendente'}
            </Tag>
        )
    },
    {
        title: 'Ações',
        key: 'actions',
        align: 'right',
        render: (_, record) => {
            const hasLinkedExtract = Boolean(record.extract_batch_key);
            return (
                <Space>
                    <Tooltip
                        title={
                            hasLinkedExtract
                                ? 'Visualizar Extrato Vinculado'
                                : 'Nenhum extrato vinculado'
                        }
                    >
                        <Button
                            type="text"
                            disabled={!hasLinkedExtract}
                            loading={loadingExtractPaymentKey === record.key}
                            icon={
                                <StyledViewExtractIcon
                                    $disabled={!hasLinkedExtract}
                                />
                            }
                            onClick={() => onViewExtract(record)}
                        />
                    </Tooltip>
                    <Tooltip title="Editar Pagamento">
                        <Button
                            type="text"
                            icon={<StyledEditIcon />}
                            onClick={() => onEdit(record)}
                        />
                    </Tooltip>
                </Space>
            );
        }
    }
];
