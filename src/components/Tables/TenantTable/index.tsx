import React, { useState, useEffect, useCallback } from 'react';
import {
    Table,
    Button,
    Switch,
    Input,
    Space,
    Tooltip,
    TablePaginationConfig
} from 'antd';
import { PlusOutlined, EditOutlined, ReloadOutlined } from '@ant-design/icons';
import { ITenant } from 'interfaces/tenant';
import { TenantService } from 'services/tenant_service';
import { TenantModal } from 'components/Modals/TenantModal';
import {
    AdvancedFilterField,
    AdvancedFiltersToggleButton,
    countActiveFilters,
    normalizeStringFilter,
    TableAdvancedFilters
} from 'components/common/TableAdvancedFilters';
import { FILTER_DEBOUNCE_MS } from 'constants/filters';
import { TableContainer, Toolbar, FiltersArea } from '../sharedStyles';

interface TenantAdvancedFiltersState {
    name: string;
    document_number: string;
    property_name: string;
    property_address: string;
}

const INITIAL_TENANT_ADVANCED_FILTERS: TenantAdvancedFiltersState = {
    name: '',
    document_number: '',
    property_name: '',
    property_address: ''
};

export const TenantTable: React.FC = () => {
    const [tenants, setTenants] = useState<ITenant[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTenant, setEditingTenant] = useState<ITenant | null>(null);

    const [onlyActiveContracts, setOnlyActiveContracts] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
    const [draftFilters, setDraftFilters] =
        useState<TenantAdvancedFiltersState>(INITIAL_TENANT_ADVANCED_FILTERS);
    const [appliedFilters, setAppliedFilters] =
        useState<TenantAdvancedFiltersState>(INITIAL_TENANT_ADVANCED_FILTERS);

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
        setDraftFilters(INITIAL_TENANT_ADVANCED_FILTERS);
        setAppliedFilters(INITIAL_TENANT_ADVANCED_FILTERS);
        setTableParams((prev) => ({ ...prev, current: 1 }));
    };

    const fetchTenants = useCallback(async () => {
        setLoading(true);
        try {
            const skip = (tableParams.current - 1) * tableParams.pageSize;
            const response = await TenantService.getPaginate({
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
                ),
                only_active_contracts: onlyActiveContracts
            });
            setTenants(response.data);
            setTotal(response.total);
        } catch (error) {
            console.error('Erro ao carregar inquilinos', error);
        } finally {
            setLoading(false);
        }
    }, [onlyActiveContracts, searchText, appliedFilters, tableParams]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchTenants();
        }, FILTER_DEBOUNCE_MS);
        return () => clearTimeout(timeoutId);
    }, [fetchTenants]);

    const handleTableChange = (pagination: TablePaginationConfig) => {
        setTableParams({
            current: pagination.current || 1,
            pageSize: pagination.pageSize || 10
        });
    };

    const handleCreateNew = () => {
        setEditingTenant(null);
        setIsModalOpen(true);
    };

    const handleEdit = (record: ITenant) => {
        setEditingTenant(record);
        setIsModalOpen(true);
    };

    const columns = [
        {
            title: 'Nome',
            dataIndex: 'name',
            key: 'name',
            sorter: (a: ITenant, b: ITenant) => a.name.localeCompare(b.name)
        },
        {
            title: 'Documento (CPF/CNPJ)',
            dataIndex: 'document_number',
            key: 'document_number'
        },
        {
            title: 'Ações',
            key: 'actions',
            align: 'right' as const,
            render: (_: unknown, record: ITenant) => (
                <Tooltip title="Editar Inquilino">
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
                        onChange={(e) => {
                            setSearchText(e.target.value);
                            setTableParams((prev) => ({ ...prev, current: 1 }));
                        }}
                        style={{ width: 280 }}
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
                        <span style={{ fontSize: '14px', color: '#495057' }}>
                            Apenas em Contratos Ativos
                        </span>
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
                        onClick={fetchTenants}
                        loading={loading}
                    >
                        Atualizar
                    </Button>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleCreateNew}
                    >
                        Novo Inquilino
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
                        placeholder="Nome do inquilino"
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
                <AdvancedFilterField label="Imóvel (via contrato)">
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
                dataSource={tenants}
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

            <TenantModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchTenants}
                initialData={editingTenant}
            />
        </TableContainer>
    );
};
