import React from 'react';
import { Button, Descriptions, Space, Tag } from 'antd';
import { EditOutlined, FilePdfOutlined } from '@ant-design/icons';
import { IContract } from 'interfaces/contract';
import { IGuarantee } from 'interfaces/guarantee';
import { formatBRL, formatDate, fromApiPercentage } from 'utils/formatters';
import { StyledModal } from '../sharedStyles';
import {
    DocumentRow,
    EmptyHint,
    ModalSections,
    OwnersList,
    SectionCard,
    SectionTitle,
    SummaryBanner,
    SummaryLabel,
    SummaryMetric,
    SummaryValue
} from './styles';

interface ContractDetailsModalProps {
    isOpen: boolean;
    contract: IContract | null;
    onClose: () => void;
    onEdit?: (contract: IContract) => void;
}

const renderGuaranteeDetails = (guarantee?: IGuarantee) => {
    if (!guarantee) {
        return <EmptyHint>Nenhuma garantia vinculada.</EmptyHint>;
    }

    if (guarantee.type === 'deposit') {
        return (
            <Descriptions column={2} size="small">
                <Descriptions.Item label="Tipo">
                    <Tag color="green">Caução / Depósito</Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Valor">
                    {formatBRL(guarantee.amount)}
                </Descriptions.Item>
                <Descriptions.Item label="Forma">
                    {guarantee.paid_in_cash
                        ? 'Dinheiro Vivo'
                        : 'Transferência / Boleto'}
                </Descriptions.Item>
                <Descriptions.Item label="Data do Depósito">
                    {guarantee.deposit_date
                        ? formatDate(guarantee.deposit_date)
                        : '-'}
                </Descriptions.Item>
            </Descriptions>
        );
    }

    if (guarantee.type === 'guarantor') {
        return (
            <Descriptions column={2} size="small">
                <Descriptions.Item label="Tipo">
                    <Tag color="blue">Fiador</Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Nome">
                    {guarantee.name}
                </Descriptions.Item>
                <Descriptions.Item label="CPF / CNPJ">
                    {guarantee.document_number}
                </Descriptions.Item>
            </Descriptions>
        );
    }

    return (
        <Descriptions column={2} size="small">
            <Descriptions.Item label="Tipo">
                <Tag color="purple">Seguro Fiança</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Seguradora">
                {guarantee.insurance_company}
            </Descriptions.Item>
            <Descriptions.Item label="Valor">
                {formatBRL(guarantee.value)}
            </Descriptions.Item>
            <Descriptions.Item label="Validade">
                {guarantee.validity}
            </Descriptions.Item>
        </Descriptions>
    );
};

export const ContractDetailsModal: React.FC<ContractDetailsModalProps> = ({
    isOpen,
    contract,
    onClose,
    onEdit
}) => {
    if (!contract) {
        return null;
    }

    const isActive = contract.status === 'active';

    const footerButtons = [
        <Button key="close" onClick={onClose}>
            Fechar
        </Button>
    ];

    if (onEdit) {
        footerButtons.push(
            <Button
                key="edit"
                type="primary"
                icon={<EditOutlined />}
                onClick={() => {
                    onClose();
                    onEdit(contract);
                }}
            >
                Editar Contrato
            </Button>
        );
    }

    return (
        <StyledModal
            title="Detalhes do Contrato"
            open={isOpen}
            onCancel={onClose}
            footer={footerButtons}
            width={720}
            destroyOnClose
        >
            <ModalSections>
                <SummaryBanner>
                    <SummaryMetric>
                        <SummaryLabel>Valor do Aluguel</SummaryLabel>
                        <SummaryValue>
                            {formatBRL(contract.rent_amount)}
                        </SummaryValue>
                    </SummaryMetric>
                    <Space size="middle" wrap>
                        <Tag color={isActive ? 'green' : 'red'}>
                            {isActive ? 'Ativo' : 'Inativo'}
                        </Tag>
                        <Tag color={contract.real_estate ? 'blue' : 'default'}>
                            {contract.real_estate
                                ? contract.real_estate.name
                                : 'Locação Direta'}
                        </Tag>
                    </Space>
                </SummaryBanner>

                <SectionCard>
                    <SectionTitle>Inquilino</SectionTitle>
                    <Descriptions column={2} size="small">
                        <Descriptions.Item label="Nome">
                            {contract.tenant.name}
                        </Descriptions.Item>
                        <Descriptions.Item label="CPF / CNPJ">
                            {contract.tenant.document_number}
                        </Descriptions.Item>
                    </Descriptions>
                </SectionCard>

                <SectionCard>
                    <SectionTitle>Imóvel e Proprietários</SectionTitle>
                    <Descriptions column={2} size="small">
                        <Descriptions.Item label="Imóvel">
                            {contract.property.property_name}
                        </Descriptions.Item>
                        <Descriptions.Item label="Sala / Quarto">
                            {contract.room_name || 'Imóvel inteiro'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Endereço" span={2}>
                            {contract.property.address}
                        </Descriptions.Item>
                        <Descriptions.Item label="Proprietários" span={2}>
                            {contract.property.equity_participations.length >
                            0 ? (
                                <OwnersList>
                                    {contract.property.equity_participations.map(
                                        (participation) => (
                                            <Tag key={participation.owner.key}>
                                                {participation.owner.name} (
                                                {
                                                    participation.participation_percentage
                                                }
                                                %)
                                            </Tag>
                                        )
                                    )}
                                </OwnersList>
                            ) : (
                                <EmptyHint>
                                    Sem proprietário cadastrado
                                </EmptyHint>
                            )}
                        </Descriptions.Item>
                    </Descriptions>
                </SectionCard>

                {contract.real_estate && (
                    <SectionCard>
                        <SectionTitle>Imobiliária</SectionTitle>
                        <Descriptions column={2} size="small">
                            <Descriptions.Item label="Nome">
                                {contract.real_estate.name}
                            </Descriptions.Item>
                            <Descriptions.Item label="CNPJ">
                                {contract.real_estate.cnpj}
                            </Descriptions.Item>
                            <Descriptions.Item label="Taxa de Administração">
                                {fromApiPercentage(
                                    contract.real_estate.commission
                                )}
                                %
                            </Descriptions.Item>
                            <Descriptions.Item label="Telefone">
                                {contract.real_estate.phone}
                            </Descriptions.Item>
                            <Descriptions.Item label="Endereço" span={2}>
                                {contract.real_estate.address}
                            </Descriptions.Item>
                        </Descriptions>
                    </SectionCard>
                )}

                <SectionCard>
                    <SectionTitle>Garantia</SectionTitle>
                    {renderGuaranteeDetails(contract.guarantee)}
                </SectionCard>

                <SectionCard>
                    <DocumentRow>
                        <SectionTitle>Documento do Contrato</SectionTitle>
                        {contract.file_path ? (
                            <Button
                                type="link"
                                icon={<FilePdfOutlined />}
                                href={contract.file_path}
                                target="_blank"
                                rel="noreferrer"
                            >
                                Abrir PDF do Contrato
                            </Button>
                        ) : (
                            <EmptyHint>Nenhum PDF anexado.</EmptyHint>
                        )}
                    </DocumentRow>
                </SectionCard>
            </ModalSections>
        </StyledModal>
    );
};
