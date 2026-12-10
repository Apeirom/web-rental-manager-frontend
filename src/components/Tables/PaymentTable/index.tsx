import React, { useCallback, useEffect, useState } from 'react';
import { Button, Space, Table } from 'antd';
import type { TablePaginationConfig } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { IExtractBatch } from 'interfaces/extract_batch';
import { IPayment } from 'interfaces/payment';
import { ExtractBatchService } from 'services/extract_service';
import { PaymentService } from 'services/payment_service';
import { ExtractBatchDetailsModal } from 'components/Modals/ExtractBatchDetailsModal';
import { PaymentModal } from 'components/Modals/PaymentModal';
import { notifyApiError } from 'utils/error_handler';
import {
    AdvancedFiltersToggleButton,
    countActiveFilters,
    normalizeStringFilter
} from 'components/common/TableAdvancedFilters';
import { FILTER_DEBOUNCE_MS } from 'constants/filters';
import { FiltersArea, TableContainer, Toolbar } from '../sharedStyles';
import { getPaymentColumns } from './columns';
import {
    INITIAL_PAYMENT_ADVANCED_FILTERS,
    PaymentAdvancedFiltersState,
    PaymentTableFilters
} from './filters';
import { FilterRangePicker, FilterSelect } from './styles';

export const PaymentTable: React.FC = () => {
    const [payments, setPayments] = useState<IPayment[]>([]);
    const [total, setTotal] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(false);
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [editingPayment, setEditingPayment] = useState<IPayment | null>(null);
    const [viewingBatch, setViewingBatch] = useState<IExtractBatch | null>(
        null
    );
    const [loadingExtractPaymentKey, setLoadingExtractPaymentKey] = useState<
        string | null
    >(null);

    const [dateRange, setDateRange] = useState<[string, string] | null>(null);
    const [statusFilter, setStatusFilter] = useState<string | null>(null);
    const [isAdvancedOpen, setIsAdvancedOpen] = useState<boolean>(false);
    const [draftFilters, setDraftFilters] =
        useState<PaymentAdvancedFiltersState>(INITIAL_PAYMENT_ADVANCED_FILTERS);
    const [appliedFilters, setAppliedFilters] =
        useState<PaymentAdvancedFiltersState>(INITIAL_PAYMENT_ADVANCED_FILTERS);

    const [tableParams, setTableParams] = useState({
        current: 1,
        pageSize: 10
    });

    const activeAdvancedCount = countActiveFilters({ ...appliedFilters });

    const handleApplyAdvancedFilters = () => {
        setAppliedFilters({ ...draftFilters });
        setTableParams((prev) => ({ ...prev, current: 1 }));
    };

    const handleClearAdvancedFilters = () => {
        setDraftFilters(INITIAL_PAYMENT_ADVANCED_FILTERS);
        setAppliedFilters(INITIAL_PAYMENT_ADVANCED_FILTERS);
        setTableParams((prev) => ({ ...prev, current: 1 }));
    };

    const fetchPayments = useCallback(async () => {
        setLoading(true);
        try {
            const skip = (tableParams.current - 1) * tableParams.pageSize;

            const startDate =
                dateRange && dateRange[0] !== '' ? dateRange[0] : undefined;
            const endDate =
                dateRange && dateRange[1] !== '' ? dateRange[1] : undefined;

            let isLinkedParam: boolean | undefined;
            if (statusFilter === 'linked') isLinkedParam = true;
            if (statusFilter === 'unlinked') isLinkedParam = false;

            const response = await PaymentService.getPaginate({
                skip,
                limit: tableParams.pageSize,
                min_amount: appliedFilters.min_amount,
                max_amount: appliedFilters.max_amount,
                start_date: startDate,
                end_date: endDate,
                is_linked: isLinkedParam,
                tenant_name: normalizeStringFilter(appliedFilters.tenant_name),
                owner_name: normalizeStringFilter(appliedFilters.owner_name),
                real_estate_name: normalizeStringFilter(
                    appliedFilters.real_estate_name
                ),
                property_name: normalizeStringFilter(
                    appliedFilters.property_name
                ),
                property_address: normalizeStringFilter(
                    appliedFilters.property_address
                )
            });
            setPayments(response.data);
            setTotal(response.total);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, [tableParams, dateRange, statusFilter, appliedFilters]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchPayments();
        }, FILTER_DEBOUNCE_MS);
        return () => clearTimeout(timeoutId);
    }, [fetchPayments]);

    const handleTableChange = (pagination: TablePaginationConfig) => {
        setTableParams({
            current: pagination.current || 1,
            pageSize: pagination.pageSize || 10
        });
    };

    const handleCreateNew = () => {
        setEditingPayment(null);
        setIsModalOpen(true);
    };

    const handleEdit = (record: IPayment) => {
        setEditingPayment(record);
        setIsModalOpen(true);
    };

    const handleViewExtract = async (record: IPayment) => {
        if (!record.extract_batch_key) {
            return;
        }
        setLoadingExtractPaymentKey(record.key);
        try {
            const batch = await ExtractBatchService.getByKey(
                record.extract_batch_key
            );
            setViewingBatch(batch);
        } catch (error) {
            await notifyApiError(
                error,
                'Erro ao carregar o extrato vinculado.'
            );
        } finally {
            setLoadingExtractPaymentKey(null);
        }
    };

    const columns = getPaymentColumns({
        onViewExtract: handleViewExtract,
        loadingExtractPaymentKey,
        onEdit: handleEdit
    });

    return (
        <TableContainer>
            <Toolbar>
                <FiltersArea>
                    <Space size="middle" wrap>
                        <FilterRangePicker
                            placeholder={['Data Inicial', 'Data Final']}
                            format="YYYY-MM-DD"
                            onChange={(_, dateStrings) => {
                                if (
                                    dateStrings &&
                                    dateStrings[0] &&
                                    dateStrings[1]
                                ) {
                                    setDateRange([
                                        dateStrings[0],
                                        dateStrings[1]
                                    ]);
                                } else {
                                    setDateRange(null);
                                }
                                setTableParams((prev) => ({
                                    ...prev,
                                    current: 1
                                }));
                            }}
                        />
                        <FilterSelect
                            placeholder="Filtrar por Status"
                            allowClear
                            onChange={(val) => {
                                setStatusFilter(
                                    typeof val === 'string' ? val : null
                                );
                                setTableParams((prev) => ({
                                    ...prev,
                                    current: 1
                                }));
                            }}
                            options={[
                                { value: 'unlinked', label: 'Pendentes' },
                                { value: 'linked', label: 'Conciliados' }
                            ]}
                        />
                        <AdvancedFiltersToggleButton
                            isOpen={isAdvancedOpen}
                            activeCount={activeAdvancedCount}
                            onToggle={() => setIsAdvancedOpen((prev) => !prev)}
                        />
                    </Space>
                </FiltersArea>
                <Space>
                    <Button
                        icon={<ReloadOutlined />}
                        onClick={fetchPayments}
                        loading={loading}
                    >
                        Atualizar
                    </Button>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleCreateNew}
                    >
                        Novo Recebimento
                    </Button>
                </Space>
            </Toolbar>

            <PaymentTableFilters
                isOpen={isAdvancedOpen}
                draftFilters={draftFilters}
                onChange={setDraftFilters}
                onApply={handleApplyAdvancedFilters}
                onClear={handleClearAdvancedFilters}
            />

            <Table
                columns={columns}
                dataSource={payments}
                rowKey="key"
                loading={loading}
                onChange={handleTableChange}
                pagination={{
                    current: tableParams.current,
                    pageSize: tableParams.pageSize,
                    total,
                    showSizeChanger: false
                }}
            />
            <ExtractBatchDetailsModal
                isOpen={Boolean(viewingBatch)}
                batch={viewingBatch}
                onClose={() => setViewingBatch(null)}
            />
            <PaymentModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchPayments}
                initialData={editingPayment}
            />
        </TableContainer>
    );
};
