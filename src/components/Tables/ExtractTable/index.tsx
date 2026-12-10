import React, { useCallback, useEffect, useState } from 'react';
import { Button, Space, Switch, Table } from 'antd';
import type { TablePaginationConfig } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { IExtractBatch } from 'interfaces/extract_batch';
import { ExtractBatchService } from 'services/extract_service';
import { ExtractBatchModal } from 'components/Modals/ExtractBatchModal';
import { ExtractBatchDetailsModal } from 'components/Modals/ExtractBatchDetailsModal';
import { ReconciliationModal } from 'components/Modals/ReconciliationModal';
import {
    AdvancedFiltersToggleButton,
    countActiveFilters,
    normalizeStringFilter
} from 'components/common/TableAdvancedFilters';
import { FILTER_DEBOUNCE_MS } from 'constants/filters';
import { getExtractBatchColumns, renderExpandedExtracts } from './columns';
import {
    ExtractAdvancedFiltersState,
    ExtractTableFilters,
    INITIAL_EXTRACT_ADVANCED_FILTERS
} from './filters';
import {
    FiltersArea,
    FilterSelectControl,
    SearchInput,
    SwitchLabel,
    TableContainer,
    Toolbar
} from './styles';

export const ExtractTable: React.FC = () => {
    const [batches, setBatches] = useState<IExtractBatch[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBatch, setEditingBatch] = useState<IExtractBatch | null>(
        null
    );
    const [viewingBatch, setViewingBatch] = useState<IExtractBatch | null>(
        null
    );
    const [isReconcileModalOpen, setIsReconcileModalOpen] = useState(false);
    const [reconcilingBatch, setReconcilingBatch] =
        useState<IExtractBatch | null>(null);

    const [onlyActiveContracts, setOnlyActiveContracts] = useState(true);
    const [searchText, setSearchText] = useState('');
    const [isReconciledFilter, setIsReconciledFilter] = useState<
        boolean | null
    >(null);
    const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
    const [draftFilters, setDraftFilters] =
        useState<ExtractAdvancedFiltersState>(INITIAL_EXTRACT_ADVANCED_FILTERS);
    const [appliedFilters, setAppliedFilters] =
        useState<ExtractAdvancedFiltersState>(INITIAL_EXTRACT_ADVANCED_FILTERS);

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
        setDraftFilters(INITIAL_EXTRACT_ADVANCED_FILTERS);
        setAppliedFilters(INITIAL_EXTRACT_ADVANCED_FILTERS);
        setTableParams((prev) => ({ ...prev, current: 1 }));
    };

    const handleCreateNew = () => {
        setEditingBatch(null);
        setIsModalOpen(true);
    };

    const handleEdit = (record: IExtractBatch) => {
        setEditingBatch(record);
        setIsModalOpen(true);
    };

    const handleReconcile = (record: IExtractBatch) => {
        setReconcilingBatch(record);
        setIsReconcileModalOpen(true);
    };

    const fetchBatches = useCallback(async () => {
        setLoading(true);
        try {
            const skip = (tableParams.current - 1) * tableParams.pageSize;
            const response = await ExtractBatchService.getPaginate({
                skip,
                limit: tableParams.pageSize,
                search_term: normalizeStringFilter(searchText),
                only_active_contracts: onlyActiveContracts,
                is_reconciled:
                    isReconciledFilter !== null
                        ? isReconciledFilter
                        : undefined,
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
                ),
                room_name: normalizeStringFilter(appliedFilters.room_name),
                month_ref: appliedFilters.month_ref,
                year_ref: appliedFilters.year_ref
            });
            setBatches(response.data);
            setTotal(response.total);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, [
        onlyActiveContracts,
        searchText,
        isReconciledFilter,
        appliedFilters,
        tableParams
    ]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchBatches();
        }, FILTER_DEBOUNCE_MS);
        return () => clearTimeout(timeoutId);
    }, [fetchBatches]);

    const handleTableChange = (pagination: TablePaginationConfig) => {
        setTableParams({
            current: pagination.current || 1,
            pageSize: pagination.pageSize || 10
        });
    };

    const columns = getExtractBatchColumns({
        onView: setViewingBatch,
        onEdit: handleEdit,
        onReconcile: handleReconcile
    });

    return (
        <TableContainer>
            <Toolbar>
                <FiltersArea>
                    <SearchInput
                        placeholder="Buscar por inquilino, imóvel, proprietário ou endereço..."
                        allowClear
                        onChange={(e) => {
                            setSearchText(e.target.value);
                            setTableParams((prev) => ({ ...prev, current: 1 }));
                        }}
                    />
                    <FilterSelectControl
                        placeholder="Filtrar por Status"
                        allowClear
                        onChange={(val) => {
                            setIsReconciledFilter(
                                typeof val === 'boolean' ? val : null
                            );
                            setTableParams((prev) => ({ ...prev, current: 1 }));
                        }}
                        options={[
                            { value: false, label: 'Pendentes' },
                            { value: true, label: 'Conciliados' }
                        ]}
                    />
                    <Space>
                        <Switch
                            checked={onlyActiveContracts}
                            onChange={(checked) => {
                                setOnlyActiveContracts(checked);
                                setTableParams((prev) => ({
                                    ...prev,
                                    current: 1
                                }));
                            }}
                        />
                        <SwitchLabel>Apenas Contratos Ativos</SwitchLabel>
                    </Space>
                    <AdvancedFiltersToggleButton
                        isOpen={isAdvancedOpen}
                        activeCount={activeAdvancedCount}
                        onToggle={() => setIsAdvancedOpen((prev) => !prev)}
                    />
                </FiltersArea>

                <Space>
                    <Button
                        icon={<ReloadOutlined />}
                        onClick={fetchBatches}
                        loading={loading}
                    >
                        Atualizar
                    </Button>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleCreateNew}
                    >
                        Novo Lote / Extrato
                    </Button>
                </Space>
            </Toolbar>

            <ExtractTableFilters
                isOpen={isAdvancedOpen}
                draftFilters={draftFilters}
                onChange={setDraftFilters}
                onApply={handleApplyAdvancedFilters}
                onClear={handleClearAdvancedFilters}
            />

            <Table
                columns={columns}
                dataSource={batches}
                rowKey="key"
                loading={loading}
                onChange={handleTableChange}
                expandable={{ expandedRowRender: renderExpandedExtracts }}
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
                onEdit={handleEdit}
                onReconcile={handleReconcile}
            />

            <ExtractBatchModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchBatches}
                initialData={editingBatch}
            />

            {reconcilingBatch && (
                <ReconciliationModal
                    isOpen={isReconcileModalOpen}
                    onClose={() => {
                        setIsReconcileModalOpen(false);
                        setReconcilingBatch(null);
                    }}
                    onSuccess={fetchBatches}
                    batch={reconcilingBatch}
                />
            )}
        </TableContainer>
    );
};
