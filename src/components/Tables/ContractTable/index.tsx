import React, { useCallback, useEffect, useState } from 'react';
import { Button, Space, Switch, Table } from 'antd';
import type { TablePaginationConfig } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { IContract } from 'interfaces/contract';
import { ContractService } from 'services/contract_service';
import { ContractModal } from 'components/Modals/ContractModal';
import { ContractDetailsModal } from 'components/Modals/ContractDetailsModal';
import {
    AdvancedFiltersToggleButton,
    countActiveFilters,
    normalizeStringFilter
} from 'components/common/TableAdvancedFilters';
import { FILTER_DEBOUNCE_MS } from 'constants/filters';
import {
    FiltersArea,
    SearchInput,
    SwitchLabel,
    TableContainer,
    Toolbar
} from '../sharedStyles';
import { getContractColumns } from './columns';
import {
    ContractAdvancedFiltersState,
    ContractTableFilters,
    INITIAL_CONTRACT_ADVANCED_FILTERS
} from './filters';

export const ContractTable: React.FC = () => {
    const [contracts, setContracts] = useState<IContract[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingContract, setEditingContract] = useState<IContract | null>(
        null
    );
    const [viewingContract, setViewingContract] = useState<IContract | null>(
        null
    );
    const [onlyActiveContracts, setOnlyActiveContracts] = useState(true);
    const [searchText, setSearchText] = useState('');
    const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
    const [draftFilters, setDraftFilters] =
        useState<ContractAdvancedFiltersState>(
            INITIAL_CONTRACT_ADVANCED_FILTERS
        );
    const [appliedFilters, setAppliedFilters] =
        useState<ContractAdvancedFiltersState>(
            INITIAL_CONTRACT_ADVANCED_FILTERS
        );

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
        setDraftFilters(INITIAL_CONTRACT_ADVANCED_FILTERS);
        setAppliedFilters(INITIAL_CONTRACT_ADVANCED_FILTERS);
        setTableParams((prev) => ({ ...prev, current: 1 }));
    };

    const fetchContracts = useCallback(async () => {
        setLoading(true);
        try {
            const skip = (tableParams.current - 1) * tableParams.pageSize;
            const response = await ContractService.getPaginate({
                skip,
                limit: tableParams.pageSize,
                status: onlyActiveContracts ? 'active' : undefined,
                search_term: normalizeStringFilter(searchText),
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
                guarantee_type: appliedFilters.guarantee_type
            });
            setContracts(response.data);
            setTotal(response.total);
        } catch (error) {
            console.error('Erro ao carregar contratos', error);
        } finally {
            setLoading(false);
        }
    }, [onlyActiveContracts, searchText, appliedFilters, tableParams]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchContracts();
        }, FILTER_DEBOUNCE_MS);
        return () => clearTimeout(timeoutId);
    }, [fetchContracts]);

    const handleTableChange = (pagination: TablePaginationConfig) => {
        setTableParams({
            current: pagination.current || 1,
            pageSize: pagination.pageSize || 10
        });
    };

    const handleCreateNew = () => {
        setEditingContract(null);
        setIsModalOpen(true);
    };

    const handleEdit = (contract: IContract) => {
        setEditingContract(contract);
        setIsModalOpen(true);
    };

    const columns = getContractColumns({
        onView: setViewingContract,
        onEdit: handleEdit
    });

    return (
        <TableContainer>
            <Toolbar>
                <FiltersArea>
                    <SearchInput
                        placeholder="Buscar por inquilino, imóvel, endereço ou imobiliária..."
                        allowClear
                        onChange={(e) => {
                            setSearchText(e.target.value);
                            setTableParams((prev) => ({ ...prev, current: 1 }));
                        }}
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
                        onClick={fetchContracts}
                        loading={loading}
                    >
                        Atualizar
                    </Button>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleCreateNew}
                    >
                        Novo Contrato
                    </Button>
                </Space>
            </Toolbar>

            <ContractTableFilters
                isOpen={isAdvancedOpen}
                draftFilters={draftFilters}
                onChange={setDraftFilters}
                onApply={handleApplyAdvancedFilters}
                onClear={handleClearAdvancedFilters}
            />

            <Table
                columns={columns}
                dataSource={contracts}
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

            <ContractDetailsModal
                isOpen={Boolean(viewingContract)}
                contract={viewingContract}
                onClose={() => setViewingContract(null)}
                onEdit={handleEdit}
            />

            <ContractModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchContracts}
                initialData={editingContract}
            />
        </TableContainer>
    );
};
