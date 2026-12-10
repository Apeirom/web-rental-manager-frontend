import React, { useCallback, useEffect, useState } from 'react';
import { Button, Space, Switch, Table } from 'antd';
import type { TablePaginationConfig } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { IRealEstate } from 'interfaces/real_estate';
import { RealEstateService } from 'services/real_estate_service';
import { RealEstateModal } from 'components/Modals/RealEstateModal';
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
import { getRealEstateColumns } from './columns';
import {
    INITIAL_REAL_ESTATE_ADVANCED_FILTERS,
    RealEstateAdvancedFiltersState,
    RealEstateTableFilters
} from './filters';

export const RealEstateTable: React.FC = () => {
    const [realEstates, setRealEstates] = useState<IRealEstate[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRealEstate, setEditingRealEstate] =
        useState<IRealEstate | null>(null);

    const [onlyActiveContracts, setOnlyActiveContracts] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
    const [draftFilters, setDraftFilters] =
        useState<RealEstateAdvancedFiltersState>(
            INITIAL_REAL_ESTATE_ADVANCED_FILTERS
        );
    const [appliedFilters, setAppliedFilters] =
        useState<RealEstateAdvancedFiltersState>(
            INITIAL_REAL_ESTATE_ADVANCED_FILTERS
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
        setDraftFilters(INITIAL_REAL_ESTATE_ADVANCED_FILTERS);
        setAppliedFilters(INITIAL_REAL_ESTATE_ADVANCED_FILTERS);
        setTableParams((prev) => ({ ...prev, current: 1 }));
    };

    const fetchRealEstates = useCallback(async () => {
        setLoading(true);
        try {
            const skip = (tableParams.current - 1) * tableParams.pageSize;
            const response = await RealEstateService.getPaginate({
                skip,
                limit: tableParams.pageSize,
                search_term: normalizeStringFilter(searchText),
                name: normalizeStringFilter(appliedFilters.name),
                cnpj: normalizeStringFilter(appliedFilters.cnpj),
                address: normalizeStringFilter(appliedFilters.address),
                phone: normalizeStringFilter(appliedFilters.phone),
                only_active_contracts: onlyActiveContracts
            });
            setRealEstates(response.data);
            setTotal(response.total);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, [onlyActiveContracts, searchText, appliedFilters, tableParams]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchRealEstates();
        }, FILTER_DEBOUNCE_MS);
        return () => clearTimeout(timeoutId);
    }, [fetchRealEstates]);

    const handleTableChange = (pagination: TablePaginationConfig) => {
        setTableParams({
            current: pagination.current || 1,
            pageSize: pagination.pageSize || 10
        });
    };

    const handleCreateNew = () => {
        setEditingRealEstate(null);
        setIsModalOpen(true);
    };

    const handleEdit = (record: IRealEstate) => {
        setEditingRealEstate(record);
        setIsModalOpen(true);
    };

    const columns = getRealEstateColumns({ onEdit: handleEdit });

    return (
        <TableContainer>
            <Toolbar>
                <FiltersArea>
                    <SearchInput
                        placeholder="Buscar por nome ou CNPJ..."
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
                        <SwitchLabel>Apenas em Contratos Ativos</SwitchLabel>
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
                        onClick={fetchRealEstates}
                        loading={loading}
                    >
                        Atualizar
                    </Button>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleCreateNew}
                    >
                        Nova Imobiliária
                    </Button>
                </Space>
            </Toolbar>

            <RealEstateTableFilters
                isOpen={isAdvancedOpen}
                draftFilters={draftFilters}
                onChange={setDraftFilters}
                onApply={handleApplyAdvancedFilters}
                onClear={handleClearAdvancedFilters}
            />

            <Table
                columns={columns}
                dataSource={realEstates}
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
            <RealEstateModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchRealEstates}
                initialData={editingRealEstate}
            />
        </TableContainer>
    );
};
