import React from 'react';
import { Button, Space, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
    ApiOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    EditOutlined,
    FilePdfOutlined
} from '@ant-design/icons';
import { EXTRACT_ITEM_CATEGORIES } from 'constants/extract';
import { IExtract } from 'interfaces/extract';
import { IExtractBatch } from 'interfaces/extract_batch';
import { IExtractItem } from 'interfaces/extract_item';
import { formatBRL, formatDate } from 'utils/formatters';
import { StyledModal } from '../sharedStyles';
import {
    BatchSummaryBanner,
    ExtractCard,
    ExtractCardFooter,
    ExtractCardHeader,
    ExtractTitleGroup,
    ItemAmountText,
    MetaInfo,
    ModalSections,
    NetTransferValue,
    PropertySubtitle,
    SummaryLabel,
    SummaryMetric,
    TenantTitle,
    TotalValue
} from './styles';

interface ExtractBatchDetailsModalProps {
    isOpen: boolean;
    batch: IExtractBatch | null;
    onClose: () => void;
    onEdit?: (batch: IExtractBatch) => void;
    onReconcile?: (batch: IExtractBatch) => void;
}

const getOwnersLabel = (extract: IExtract): string => {
    const names = extract.contract.property.equity_participations.map(
        (participation) => participation.owner.name
    );
    return names.length > 0 ? names.join(', ') : 'Sem proprietário cadastrado';
};

const itemColumns: ColumnsType<IExtractItem> = [
    {
        title: 'Categoria',
        dataIndex: 'category',
        key: 'category',
        render: (category: IExtractItem['category']) =>
            EXTRACT_ITEM_CATEGORIES[category]?.description || category
    },
    {
        title: 'Descrição',
        dataIndex: 'description',
        key: 'description'
    },
    {
        title: 'Natureza',
        key: 'nature',
        render: (_, item) => (
            <Space size="small" wrap>
                <Tag color={item.is_credit ? 'green' : 'volcano'}>
                    {item.is_credit ? 'Crédito' : 'Débito'}
                </Tag>
                {item.is_withheld_at_source && (
                    <Tag color="orange">Retido na fonte</Tag>
                )}
            </Space>
        )
    },
    {
        title: 'Valor',
        dataIndex: 'amount',
        key: 'amount',
        align: 'right',
        render: (amount: number, item) => (
            <ItemAmountText $isWithheld={item.is_withheld_at_source}>
                {item.is_withheld_at_source ? '- ' : ''}
                {formatBRL(amount)}
            </ItemAmountText>
        )
    }
];

export const ExtractBatchDetailsModal: React.FC<
    ExtractBatchDetailsModalProps
> = ({ isOpen, batch, onClose, onEdit, onReconcile }) => {
    if (!batch) {
        return null;
    }

    const isReconciled = batch.status === 'linked';

    const footerButtons = [
        <Button key="close" onClick={onClose}>
            Fechar
        </Button>
    ];

    if (onReconcile && !isReconciled) {
        footerButtons.push(
            <Button
                key="reconcile"
                icon={<ApiOutlined />}
                onClick={() => {
                    onClose();
                    onReconcile(batch);
                }}
            >
                Conciliar Pagamento
            </Button>
        );
    }

    if (onEdit) {
        footerButtons.push(
            <Button
                key="edit"
                type="primary"
                icon={<EditOutlined />}
                onClick={() => {
                    onClose();
                    onEdit(batch);
                }}
            >
                Editar Lote
            </Button>
        );
    }

    return (
        <StyledModal
            title={
                batch.extracts.length > 1
                    ? `Detalhes do Lote (${batch.extracts.length} extratos)`
                    : 'Detalhes do Extrato'
            }
            open={isOpen}
            onCancel={onClose}
            footer={footerButtons}
            width={820}
            destroyOnClose
        >
            <ModalSections>
                <BatchSummaryBanner>
                    <SummaryMetric>
                        <SummaryLabel>Líquido Total do Lote</SummaryLabel>
                        <TotalValue>
                            {formatBRL(batch.total_net_transfer)}
                        </TotalValue>
                        <MetaInfo>
                            Data do Repasse:{' '}
                            {batch.transfer_date
                                ? formatDate(batch.transfer_date)
                                : 'Não informada'}
                        </MetaInfo>
                    </SummaryMetric>

                    <Space direction="vertical" align="end" size={4}>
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
                        {batch.payment && (
                            <MetaInfo>
                                Pagamento em{' '}
                                {formatDate(batch.payment.payment_date)} (
                                {formatBRL(batch.payment.amount)})
                            </MetaInfo>
                        )}
                        {batch.file_path && (
                            <Button
                                type="link"
                                size="small"
                                icon={<FilePdfOutlined />}
                                href={batch.file_path}
                                target="_blank"
                                rel="noreferrer"
                            >
                                Ver Comprovante PDF
                            </Button>
                        )}
                    </Space>
                </BatchSummaryBanner>

                {batch.extracts.map((extract, index) => {
                    const roomSuffix = extract.contract.room_name
                        ? ` — ${extract.contract.room_name}`
                        : '';
                    const referenceLabel = `${String(
                        extract.month_ref
                    ).padStart(2, '0')}/${extract.year_ref}`;

                    return (
                        <ExtractCard key={extract.key || index}>
                            <ExtractCardHeader>
                                <ExtractTitleGroup>
                                    <TenantTitle>
                                        {extract.contract.tenant.name}
                                    </TenantTitle>
                                    <PropertySubtitle>
                                        {
                                            extract.contract.property
                                                .property_name
                                        }
                                        {roomSuffix}
                                    </PropertySubtitle>
                                    <MetaInfo>
                                        Endereço:{' '}
                                        {extract.contract.property.address}
                                    </MetaInfo>
                                    <MetaInfo>
                                        Proprietário(s):{' '}
                                        {getOwnersLabel(extract)}
                                    </MetaInfo>
                                </ExtractTitleGroup>

                                <Space
                                    direction="vertical"
                                    align="end"
                                    size={4}
                                >
                                    <Tag color="blue">
                                        Ref. {referenceLabel}
                                    </Tag>
                                    <Tag
                                        color={
                                            extract.contract.real_estate
                                                ? 'geekblue'
                                                : 'default'
                                        }
                                    >
                                        {extract.contract.real_estate
                                            ? extract.contract.real_estate.name
                                            : 'Locação Direta'}
                                    </Tag>
                                </Space>
                            </ExtractCardHeader>

                            <Table
                                columns={itemColumns}
                                dataSource={extract.items}
                                rowKey={(item, itemIndex) =>
                                    item.key || `${item.category}-${itemIndex}`
                                }
                                pagination={false}
                                size="small"
                            />

                            <ExtractCardFooter>
                                <SummaryLabel>Repasse Líquido:</SummaryLabel>
                                <NetTransferValue>
                                    {formatBRL(extract.net_transfer)}
                                </NetTransferValue>
                            </ExtractCardFooter>
                        </ExtractCard>
                    );
                })}
            </ModalSections>
        </StyledModal>
    );
};
