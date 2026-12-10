import React, { useCallback, useEffect, useState } from 'react';
import { Button, Space, Table } from 'antd';
import type { TablePaginationConfig } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { GuaranteeTypeEnum, IGuarantee } from 'interfaces/guarantee';
import { GuaranteeService } from 'services/guarantee_service';
import { GuaranteeModal } from 'components/Modals/GuaranteeModal';
import {
    AdvancedFiltersToggleButton,
    countActiveFilters,
    normalizeStringFilter
} from 'components/common/TableAdvancedFilters';
import { FILTER_DEBOUNCE_MS, GUARANTEE_TYPE_OPTIONS } from 'constants/filters';
import {
    FiltersArea,
    FilterSelectControl,
    SearchInput,
    TableContainer,
    Toolbar
} from '../sharedStyles';
import { getGuaranteeColumns } from './columns';
import {
    GuaranteeAdvancedFiltersState,
    GuaranteeTableFilters,
    INITIAL_GUARANTEE_ADVANCED_FILTERS
} from './filters';

export const GuaranteeTable: React.FC = () => {
    const [guarantees, setGuarantees] = useState<IGuarantee[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingGuarantee, setEditingGuarantee] = useState<IGuarantee | null>(
        null
    );

    const [typeFilter, setTypeFilter] = useState<GuaranteeTypeEnum | ''>('');
    const [searchText, setSearchText] = useState('');
    const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
    const [draftFilters, setDraftFilters] =
        useState<GuaranteeAdvancedFiltersState>(
            INITIAL_GUARANTEE_ADVANCED_FILTERS
        );
    const [appliedFilters, setAppliedFilters] =
        useState<GuaranteeAdvancedFiltersState>(
            INITIAL_GUARANTEE_ADVANCED_FILTERS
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
        setDraftFilters(INITIAL_GUARANTEE_ADVANCED_FILTERS);
        setAppliedFilters(INITIAL_GUARANTEE_ADVANCED_FILTERS);
        setTableParams((prev) => ({ ...prev, current: 1 }));
    };

    const fetchGuarantees = useCallback(async () => {
        setLoading(true);
        try {
            const skip = (tableParams.current - 1) * tableParams.pageSize;
            const response = await GuaranteeService.getPaginate({
                skip,
                limit: tableParams.pageSize,
                search_term: normalizeStringFilter(searchText),
                guarantee_type: typeFilter || undefined,
                guarantor_name: normalizeStringFilter(
                    appliedFilters.guarantor_name
                ),
                guarantor_document_number: normalizeStringFilter(
                    appliedFilters.guarantor_document_number
                ),
                insurance_company: normalizeStringFilter(
                    appliedFilters.insurance_company
                )
            });
            setGuarantees(response.data);
            setTotal(response.total);
        } catch (error) {
            console.error('Erro ao buscar garantias:', error);
        } finally {
            setLoading(false);
        }
    }, [typeFilter, searchText, appliedFilters, tableParams]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchGuarantees();
        }, FILTER_DEBOUNCE_MS);
        return () => clearTimeout(timeoutId);
    }, [fetchGuarantees]);

    const handleTableChange = (pagination: TablePaginationConfig) => {
        setTableParams({
            current: pagination.current || 1,
            pageSize: pagination.pageSize || 10
        });
    };

    const handleCreateNew = () => {
        setEditingGuarantee(null);
        setIsModalOpen(true);
    };

    const handleEdit = (record: IGuarantee) => {
        setEditingGuarantee(record);
        setIsModalOpen(true);
    };

    const columns = getGuaranteeColumns({ onEdit: handleEdit });

    return (
        <TableContainer>
            <Toolbar>
                <FiltersArea>
                    <SearchInput
                        placeholder="Buscar por fiador, documento ou seguradora..."
                        allowClear
                        onChange={(e) => {
                            setSearchText(e.target.value);
                            setTableParams((prev) => ({ ...prev, current: 1 }));
                        }}
                    />
                    <FilterSelectControl
                        $width={200}
                        placeholder="Todos os Tipos"
                        allowClear
                        onChange={(value) => {
                            setTypeFilter((value as GuaranteeTypeEnum) || '');
                            setTableParams((prev) => ({ ...prev, current: 1 }));
                        }}
                        options={GUARANTEE_TYPE_OPTIONS}
                    />
                    <AdvancedFiltersToggleButton
                        isOpen={isAdvancedOpen}
                        activeCount={activeAdvancedCount}
                        onToggle={() => setIsAdvancedOpen((prev) => !prev)}
                    />
                </FiltersArea>
                <Space>
                    <Button
                        icon={<ReloadOutlined />}
                        onClick={fetchGuarantees}
                        loading={loading}
                    >
                        Atualizar
                    </Button>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleCreateNew}
                    >
                        Nova Garantia
                    </Button>
                </Space>
            </Toolbar>

            <GuaranteeTableFilters
                isOpen={isAdvancedOpen}
                draftFilters={draftFilters}
                onChange={setDraftFilters}
                onApply={handleApplyAdvancedFilters}
                onClear={handleClearAdvancedFilters}
            />

            <Table
                columns={columns}
                dataSource={guarantees}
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

            <GuaranteeModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchGuarantees}
                initialData={editingGuarantee}
            />
        </TableContainer>
    );
};
