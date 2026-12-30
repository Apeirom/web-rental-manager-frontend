import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { message, Button, Spin, Tag, Popconfirm, Badge } from 'antd';
import type { CollapseProps } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';

import { RECONCILIATION_MATCH_GROUPS } from 'constants/extract';
import { IExtractBatch } from 'interfaces/extract_batch';
import { IReconciliationCandidate } from 'interfaces/payment';
import { ExtractBatchService } from 'services/extract_service';
import { PaymentService } from 'services/payment_service';
import { formatBRL, formatDate } from 'utils/formatters';
import { notifyApiError } from 'utils/error_handler';
import { StyledModal } from '../sharedStyles';
import {
    AmountDelta,
    AmountStack,
    AmountValue,
    CandidateCard,
    CandidateList,
    DateInfo,
    EmptyStateContainer,
    EmptyStateIcon,
    GroupHeaderRow,
    GroupHeaderTitle,
    GroupsCollapse,
    LoadingContainer,
    ModalTitleIcon,
    StatusAlert,
    SummaryCell,
    SummaryContainer
} from './styles';

interface ReconciliationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    batch: IExtractBatch | null;
}

const formatSignedBRL = (diff: number): string => {
    const sign = diff > 0 ? '+' : '-';
    return `${sign}${formatBRL(Math.abs(diff))}`;
};

export const ReconciliationModal: React.FC<ReconciliationModalProps> = ({
    isOpen,
    onClose,
    onSuccess,
    batch
}) => {
    const [loading, setLoading] = useState<boolean>(false);
    const [linkingId, setLinkingId] = useState<string | null>(null);
    const [candidates, setCandidates] = useState<IReconciliationCandidate[]>(
        []
    );
    const [statusMessage, setStatusMessage] = useState<string>('');
    const [activeGroupKeys, setActiveGroupKeys] = useState<string[]>([]);

    const [reconStatus, setReconStatus] = useState<
        'pending' | 'success' | 'alreadyLinked'
    >('pending');

    const fetchCandidates = useCallback(async (): Promise<void> => {
        if (!batch?.key) return;

        setLoading(true);
        try {
            const res = await ExtractBatchService.getReconciliationCandidates(
                batch.key
            );
            const nextCandidates = res.candidates || [];
            setCandidates(nextCandidates);
            setStatusMessage(res.message);
            setReconStatus(res.status);

            const firstAvailableGroup = RECONCILIATION_MATCH_GROUPS.find(
                (group) =>
                    nextCandidates.some(
                        (candidate) => candidate.match_type === group.key
                    )
            );
            setActiveGroupKeys(
                firstAvailableGroup ? [firstAvailableGroup.key] : []
            );
        } catch (error: unknown) {
            await notifyApiError(
                error,
                'Erro ao buscar informações de conciliação.'
            );
            setCandidates([]);
            setActiveGroupKeys([]);
        } finally {
            setLoading(false);
        }
    }, [batch?.key]);

    useEffect(() => {
        if (isOpen && batch) {
            fetchCandidates();
        }
    }, [isOpen, batch, fetchCandidates]);

    const handleLinkPayment = useCallback(
        async (payment: IReconciliationCandidate): Promise<void> => {
            if (!batch?.key) return;
            setLinkingId(payment.key);

            try {
                await PaymentService.update(payment.key, {
                    payment_date: payment.payment_date,
                    amount: payment.amount,
                    extract_batch_key: batch.key
                });
                message.success('Pagamento conciliado com sucesso!');
                onSuccess();
                onClose();
            } catch (error: unknown) {
                await notifyApiError(error, 'Erro ao vincular o pagamento.');
            } finally {
                setLinkingId(null);
            }
        },
        [batch?.key, onClose, onSuccess]
    );

    const handleUnlinkPayment = useCallback(
        async (payment: IReconciliationCandidate): Promise<void> => {
            setLinkingId(payment.key);
            try {
                await PaymentService.update(payment.key, {
                    payment_date: payment.payment_date,
                    amount: payment.amount,
                    extract_batch_key: undefined
                });
                message.success('Vínculo desfeito com sucesso!');
                onSuccess();
                onClose();
            } catch (error: unknown) {
                await notifyApiError(error, 'Erro ao desvincular o pagamento.');
            } finally {
                setLinkingId(null);
            }
        },
        [onClose, onSuccess]
    );

    const collapseItems: CollapseProps['items'] = useMemo(() => {
        if (!batch || reconStatus === 'alreadyLinked') return [];

        return RECONCILIATION_MATCH_GROUPS.map((group) => {
            const groupCandidates = candidates.filter(
                (candidate) => candidate.match_type === group.key
            );
            if (groupCandidates.length === 0) {
                return null;
            }

            return {
                key: group.key,
                label: (
                    <GroupHeaderRow>
                        <GroupHeaderTitle>
                            <span>{group.title}</span>
                            <Badge
                                count={groupCandidates.length}
                                showZero={false}
                            />
                        </GroupHeaderTitle>
                        <Tag color={group.tagColor}>{group.tagLabel}</Tag>
                    </GroupHeaderRow>
                ),
                children: (
                    <CandidateList>
                        {groupCandidates.map((payment) => {
                            const amountDiff = Number(
                                (
                                    payment.amount - batch.total_net_transfer
                                ).toFixed(2)
                            );
                            const hasAmountDifference = amountDiff !== 0;
                            const isDisabled =
                                linkingId !== null && linkingId !== payment.key;

                            const linkButton = (
                                <Button
                                    type="primary"
                                    icon={<CheckCircleOutlined />}
                                    loading={linkingId === payment.key}
                                    disabled={isDisabled}
                                    onClick={
                                        hasAmountDifference
                                            ? undefined
                                            : () => handleLinkPayment(payment)
                                    }
                                >
                                    Vincular
                                </Button>
                            );

                            return (
                                <CandidateCard
                                    key={payment.key}
                                    $highlight={group.key === 'exact_match'}
                                >
                                    <DateInfo>
                                        <small>Data que caiu na conta</small>
                                        <strong>
                                            {formatDate(payment.payment_date)}
                                        </strong>
                                    </DateInfo>

                                    <AmountStack>
                                        <AmountValue>
                                            {formatBRL(payment.amount)}
                                        </AmountValue>
                                        {hasAmountDifference && (
                                            <AmountDelta
                                                $isPositive={amountDiff > 0}
                                            >
                                                Diferença:{' '}
                                                {formatSignedBRL(amountDiff)}
                                            </AmountDelta>
                                        )}
                                    </AmountStack>

                                    {hasAmountDifference ? (
                                        <Popconfirm
                                            title="Valor diferente do lote"
                                            description={`O pagamento difere em ${formatSignedBRL(
                                                amountDiff
                                            )} do líquido do lote. Confirmar vínculo?`}
                                            okText="Confirmar"
                                            cancelText="Cancelar"
                                            onConfirm={() =>
                                                handleLinkPayment(payment)
                                            }
                                            disabled={isDisabled}
                                        >
                                            {linkButton}
                                        </Popconfirm>
                                    ) : (
                                        linkButton
                                    )}
                                </CandidateCard>
                            );
                        })}
                    </CandidateList>
                )
            };
        }).filter((item): item is NonNullable<typeof item> => item !== null);
    }, [batch, candidates, handleLinkPayment, linkingId, reconStatus]);

    if (!batch) return null;

    const isSingleContract = batch.extracts.length === 1;
    const propertyDisplay = isSingleContract
        ? batch.extracts[0].contract.property.property_name
        : `Lote Múltiplo (${batch.extracts.length} contratos)`;

    const refDisplay =
        batch.extracts.length > 0
            ? `${String(batch.extracts[0].month_ref).padStart(2, '0')}/${
                  batch.extracts[0].year_ref
              }`
            : '-';

    const transferDateDisplay = batch.transfer_date
        ? formatDate(batch.transfer_date)
        : null;

    const renderContent = (): React.ReactNode => {
        if (loading) {
            return (
                <LoadingContainer>
                    <Spin size="large" tip="Analisando caixa..." />
                </LoadingContainer>
            );
        }

        if (reconStatus === 'alreadyLinked' && candidates.length > 0) {
            return (
                <>
                    <StatusAlert
                        message={statusMessage}
                        type="success"
                        showIcon
                    />
                    <CandidateList>
                        {candidates.map((payment) => (
                            <CandidateCard key={payment.key} $highlight>
                                <DateInfo>
                                    <small>Data que caiu na conta</small>
                                    <strong>
                                        {formatDate(payment.payment_date)}
                                    </strong>
                                </DateInfo>
                                <AmountStack>
                                    <AmountValue>
                                        {formatBRL(payment.amount)}
                                    </AmountValue>
                                </AmountStack>
                                <Button
                                    danger
                                    type="primary"
                                    icon={<CloseCircleOutlined />}
                                    loading={linkingId === payment.key}
                                    onClick={() => handleUnlinkPayment(payment)}
                                >
                                    Desvincular
                                </Button>
                            </CandidateCard>
                        ))}
                    </CandidateList>
                </>
            );
        }

        if (collapseItems && collapseItems.length > 0) {
            return (
                <>
                    {!batch.transfer_date && (
                        <StatusAlert
                            message="Data do repasse não informada neste lote. Exibindo apenas pagamentos com o mesmo valor."
                            type="info"
                            showIcon
                        />
                    )}
                    <GroupsCollapse
                        activeKey={activeGroupKeys}
                        onChange={(keys) =>
                            setActiveGroupKeys(
                                Array.isArray(keys)
                                    ? keys.map(String)
                                    : [String(keys)]
                            )
                        }
                        items={collapseItems}
                    />
                </>
            );
        }

        return (
            <EmptyStateContainer>
                <EmptyStateIcon />
                <p>
                    Não encontramos nenhum pagamento <strong>pendente</strong>{' '}
                    compatível com o valor {formatBRL(batch.total_net_transfer)}
                    {transferDateDisplay
                        ? ` ou a data ${transferDateDisplay}`
                        : ''}
                    .
                </p>
                <small>
                    Vá até a tela de Pagamentos e registre o recebimento caso
                    ele já tenha caído na conta.
                </small>
            </EmptyStateContainer>
        );
    };

    return (
        <StyledModal
            title={
                <span>
                    <ModalTitleIcon />
                    Conciliar Pagamento
                </span>
            }
            open={isOpen}
            onCancel={onClose}
            footer={null}
            destroyOnHidden
            width={680}
        >
            <SummaryContainer>
                <SummaryCell>
                    <span className="label">Imóvel / Lote</span>
                    <span className="value">{propertyDisplay}</span>
                </SummaryCell>
                <SummaryCell>
                    <span className="label">Referência</span>
                    <span className="value">{refDisplay}</span>
                </SummaryCell>
                <SummaryCell>
                    <span className="label">Data do Repasse</span>
                    <span
                        className={
                            transferDateDisplay ? 'value' : 'value muted'
                        }
                    >
                        {transferDateDisplay || 'Não informada'}
                    </span>
                </SummaryCell>
                <SummaryCell $alignRight>
                    <span className="label">Valor Líquido Buscado</span>
                    <span className="value target-amount">
                        {formatBRL(batch.total_net_transfer)}
                    </span>
                </SummaryCell>
            </SummaryContainer>

            {renderContent()}
        </StyledModal>
    );
};
