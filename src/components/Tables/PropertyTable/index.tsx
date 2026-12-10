import React, { useCallback, useEffect, useState } from 'react';
import { Button, Space, Switch, Table } from 'antd';
import type { TablePaginationConfig } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { IProperty } from 'interfaces/property';
import { PropertyService } from 'services/property_service';
import { PropertyModal } from 'components/Modals/PropertyModal';
import {
    PROPERTY_TABLE_INITIAL_PAGE,
    PROPERTY_TABLE_PAGE_SIZE
} from 'constants/property_constants';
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
import { getPropertyColumns } from './columns';
import {
    INITIAL_PROPERTY_ADVANCED_FILTERS,
    PropertyAdvancedFiltersState,
    PropertyTableFilters
} from './filters';

export const PropertyTable: React.FC = () => {
    const [properties, setProperties] = useState<IProperty[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProperty, setEditingProperty] = useState<IProperty | null>(
        null
    );

    const [onlyActiveContracts, setOnlyActiveContracts] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
    const [draftFilters, setDraftFilters] =
        useState<PropertyAdvancedFiltersState>(
            INITIAL_PROPERTY_ADVANCED_FILTERS
        );
    const [appliedFilters, setAppliedFilters] =
        useState<PropertyAdvancedFiltersState>(
            INITIAL_PROPERTY_ADVANCED_FILTERS
        );

    const [tableParams, setTableParams] = useState({
        current: PROPERTY_TABLE_INITIAL_PAGE,
        pageSize: PROPERTY_TABLE_PAGE_SIZE
    });

    const activeAdvancedCount = countActiveFilters({ ...appliedFilters });

    const handleApplyAdvancedFilters = () => {
        setAppliedFilters({ ...draftFilters });
        setTableParams((prev) => ({
            ...prev,
            current: PROPERTY_TABLE_INITIAL_PAGE
        }));
    };

    const handleClearAdvancedFilters = () => {
        setDraftFilters(INITIAL_PROPERTY_ADVANCED_FILTERS);
        setAppliedFilters(INITIAL_PROPERTY_ADVANCED_FILTERS);
        setTableParams((prev) => ({
            ...prev,
            current: PROPERTY_TABLE_INITIAL_PAGE
        }));
    };

    const fetchProperties = useCallback(async () => {
        setLoading(true);
        try {
            const skip = (tableParams.current - 1) * tableParams.pageSize;
            const response = await PropertyService.getPaginate({
                skip,
                limit: tableParams.pageSize,
                search_term: normalizeStringFilter(searchText),
                property_name: normalizeStringFilter(
                    appliedFilters.property_name
                ),
                address: normalizeStringFilter(appliedFilters.address),
                owner_name: normalizeStringFilter(appliedFilters.owner_name),
                only_active_contracts: onlyActiveContracts
            });
            setProperties(response.data);
            setTotal(response.total);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, [onlyActiveContracts, searchText, appliedFilters, tableParams]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchProperties();
        }, FILTER_DEBOUNCE_MS);
        return () => clearTimeout(timeoutId);
    }, [fetchProperties]);

    const handleTableChange = (pagination: TablePaginationConfig) => {
        setTableParams({
            current: pagination.current || PROPERTY_TABLE_INITIAL_PAGE,
            pageSize: pagination.pageSize || PROPERTY_TABLE_PAGE_SIZE
        });
    };

    const handleCreateNew = () => {
        setEditingProperty(null);
        setIsModalOpen(true);
    };

    const handleEdit = (record: IProperty) => {
        setEditingProperty(record);
        setIsModalOpen(true);
    };

    const columns = getPropertyColumns({ onEdit: handleEdit });

    return (
        <TableContainer>
            <Toolbar>
                <FiltersArea>
                    <SearchInput
                        placeholder="Buscar por imóvel, endereço ou proprietário..."
                        allowClear
                        onChange={(e) => {
                            setSearchText(e.target.value);
                            setTableParams((prev) => ({
                                ...prev,
                                current: PROPERTY_TABLE_INITIAL_PAGE
                            }));
                        }}
                    />
                    <Space>
                        <Switch
                            checked={onlyActiveContracts}
                            onChange={(checked) => {
                                setOnlyActiveContracts(checked);
                                setTableParams((prev) => ({
                                    ...prev,
                                    current: PROPERTY_TABLE_INITIAL_PAGE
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
                        onClick={fetchProperties}
                        loading={loading}
                    >
                        Atualizar
                    </Button>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleCreateNew}
                    >
                        Novo Imóvel
                    </Button>
                </Space>
            </Toolbar>

            <PropertyTableFilters
                isOpen={isAdvancedOpen}
                draftFilters={draftFilters}
                onChange={setDraftFilters}
                onApply={handleApplyAdvancedFilters}
                onClear={handleClearAdvancedFilters}
            />

            <Table
                columns={columns}
                dataSource={properties}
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
            <PropertyModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchProperties}
                initialData={editingProperty}
            />
        </TableContainer>
    );
};
