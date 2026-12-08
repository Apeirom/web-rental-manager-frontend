import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Input, Space, Tooltip } from 'antd';
import { PlusOutlined, EditOutlined, ReloadOutlined } from '@ant-design/icons';
import { IOwner } from 'interfaces/owner';
import { OwnerService } from 'services/owner_service';
import { OwnerModal } from 'components/Modals/OwnerModal';
import {
    AdvancedFilterField,
    AdvancedFiltersToggleButton,
    countActiveFilters,
    normalizeStringFilter,
    TableAdvancedFilters
} from 'components/common/TableAdvancedFilters';
import { FILTER_DEBOUNCE_MS } from 'constants/filters';
import { TableContainer, Toolbar, FiltersArea } from '../sharedStyles';

interface OwnerAdvancedFiltersState {
    name: string;
    document_number: string;
    property_name: string;
    property_address: string;
}

const INITIAL_OWNER_ADVANCED_FILTERS: OwnerAdvancedFiltersState = {
    name: '',
    document_number: '',
    property_name: '',
    property_address: ''
};

export const OwnerTable: React.FC = () => {
    const [owners, setOwners] = useState<IOwner[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingOwner, setEditingOwner] = useState<IOwner | null>(null);
    const [searchText, setSearchText] = useState('');
    const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
    const [draftFilters, setDraftFilters] = useState<OwnerAdvancedFiltersState>(
        INITIAL_OWNER_ADVANCED_FILTERS
    );
    const [appliedFilters, setAppliedFilters] =
        useState<OwnerAdvancedFiltersState>(INITIAL_OWNER_ADVANCED_FILTERS);
    const [tableParams, setTableParams] = useState({
        current: 1,
        pageSize: 10
    });

    const activeAdvancedCount = countActiveFilters({
        ...appliedFilters
    });

    const handleApplyAdvancedFilters = () => {
        setAppliedFilters({ ...draftFilters });
        setTableParams((prev) => ({ ...prev, current: 1 }));
    };

    const handleClearAdvancedFilters = () => {
        setDraftFilters(INITIAL_OWNER_ADVANCED_FILTERS);
        setAppliedFilters(INITIAL_OWNER_ADVANCED_FILTERS);
        setTableParams((prev) => ({ ...prev, current: 1 }));
    };

    const fetchOwners = useCallback(async () => {
        setLoading(true);
        try {
            const skip = (tableParams.current - 1) * tableParams.pageSize;
            const response = await OwnerService.getPaginate({
                skip,
                limit: tableParams.pageSize,
                search_term: normalizeStringFilter(searchText),
                name: normalizeStringFilter(appliedFilters.name),
                document_number: normalizeStringFilter(
                    appliedFilters.document_number
                ),
                property_name: normalizeStringFilter(
                    appliedFilters.property_name
                ),
                property_address: normalizeStringFilter(
                    appliedFilters.property_address
                )
            });
            setOwners(response.data);
            setTotal(response.total);
        } catch (error) {
            console.error('Erro ao carregar proprietários', error);
        } finally {
            setLoading(false);
        }
    }, [searchText, appliedFilters, tableParams]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchOwners();
        }, FILTER_DEBOUNCE_MS);
        return () => clearTimeout(timeoutId);
    }, [fetchOwners]);

    const handleCreateNew = () => {
        setEditingOwner(null);
        setIsModalOpen(true);
    };

    const handleEdit = (record: IOwner) => {
        setEditingOwner(record);
        setIsModalOpen(true);
    };

    const columns = [
        {
            title: 'Nome',
            dataIndex: 'name',
            key: 'name',
            sorter: (a: IOwner, b: IOwner) => a.name.localeCompare(b.name)
        },
        {
            title: 'Documento (CPF/CNPJ)',
            dataIndex: 'document_number',
            key: 'document_number',
            render: (documentNumber: string | null) => documentNumber || '-'
        },
        {
            title: 'Ações',
            key: 'actions',
            align: 'right' as const,
            render: (_: unknown, record: IOwner) => (
                <Tooltip title="Editar Proprietário">
                    <Button
                        type="text"
                        icon={<EditOutlined style={{ color: '#0e90e2' }} />}
                        onClick={() => handleEdit(record)}
                    />
                </Tooltip>
            )
        }
    ];

    return (
        <TableContainer>
            <Toolbar>
                <FiltersArea>
                    <Input.Search
                        placeholder="Buscar por nome ou documento..."
                        allowClear
                        onChange={(event) => {
                            setSearchText(event.target.value);
                            setTableParams((previous) => ({
                                ...previous,
                                current: 1
                            }));
                        }}
                        style={{ width: 280 }}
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
                        onClick={fetchOwners}
                        loading={loading}
                    >
                        Atualizar
                    </Button>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleCreateNew}
                    >
                        Novo Proprietário
                    </Button>
                </Space>
            </Toolbar>

            <TableAdvancedFilters
                isOpen={isAdvancedOpen}
                onApply={handleApplyAdvancedFilters}
                onClear={handleClearAdvancedFilters}
            >
                <AdvancedFilterField label="Nome">
                    <Input
                        placeholder="Nome do proprietário"
                        allowClear
                        value={draftFilters.name}
                        onChange={(e) =>
                            setDraftFilters((prev) => ({
                                ...prev,
                                name: e.target.value
                            }))
                        }
                    />
                </AdvancedFilterField>
                <AdvancedFilterField label="CPF / CNPJ">
                    <Input
                        placeholder="Número do documento"
                        allowClear
                        value={draftFilters.document_number}
                        onChange={(e) =>
                            setDraftFilters((prev) => ({
                                ...prev,
                                document_number: e.target.value
                            }))
                        }
                    />
                </AdvancedFilterField>
                <AdvancedFilterField label="Imóvel (via participação)">
                    <Input
                        placeholder="Nome do imóvel"
                        allowClear
                        value={draftFilters.property_name}
                        onChange={(e) =>
                            setDraftFilters((prev) => ({
                                ...prev,
                                property_name: e.target.value
                            }))
                        }
                    />
                </AdvancedFilterField>
                <AdvancedFilterField label="Endereço do Imóvel">
                    <Input
                        placeholder="Rua, número ou bairro"
                        allowClear
                        value={draftFilters.property_address}
                        onChange={(e) =>
                            setDraftFilters((prev) => ({
                                ...prev,
                                property_address: e.target.value
                            }))
                        }
                    />
                </AdvancedFilterField>
            </TableAdvancedFilters>

            <Table
                columns={columns}
                dataSource={owners}
                rowKey="key"
                loading={loading}
                onChange={(pagination) => {
                    setTableParams({
                        current: pagination.current || 1,
                        pageSize: pagination.pageSize || 10
                    });
                }}
                pagination={{
                    current: tableParams.current,
                    pageSize: tableParams.pageSize,
                    total,
                    showSizeChanger: false
                }}
            />
            <OwnerModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchOwners}
                initialData={editingOwner}
            />
        </TableContainer>
    );
};
