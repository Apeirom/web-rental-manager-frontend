import React, { useState, useEffect, useCallback } from 'react';
import {
    Table,
    Button,
    Switch,
    Input,
    Tag,
    Space,
    Tooltip,
    TablePaginationConfig
} from 'antd';
import { PlusOutlined, EditOutlined, ReloadOutlined } from '@ant-design/icons';
import { IContract } from 'interfaces/contract';
import { ContractService } from 'services/contract_service';
import { ContractModal } from 'components/Modals/ContractModal';
import {
    AdvancedFilterField,
    AdvancedFiltersToggleButton,
    countActiveFilters,
    normalizeStringFilter,
    TableAdvancedFilters
} from 'components/common/TableAdvancedFilters';
import { FullWidthSelect } from 'components/common/TableAdvancedFilters/styles';
import { FILTER_DEBOUNCE_MS, GUARANTEE_TYPE_OPTIONS } from 'constants/filters';
import { TableContainer, Toolbar, FiltersArea } from '../sharedStyles';

interface ContractAdvancedFiltersState {
    tenant_name: string;
    owner_name: string;
    real_estate_name: string;
    property_name: string;
    property_address: string;
    room_name: string;
    guarantee_type?: string;
}

const INITIAL_CONTRACT_ADVANCED_FILTERS: ContractAdvancedFiltersState = {
    tenant_name: '',
    owner_name: '',
    real_estate_name: '',
    property_name: '',
    property_address: '',
    room_name: '',
    guarantee_type: undefined
};

export const ContractTable: React.FC = () => {
    const [contracts, setContracts] = useState<IContract[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingContract, setEditingContract] = useState<IContract | null>(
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

    const activeAdvancedCount = countActiveFilters({
        ...appliedFilters
    });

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

    const columns = [
        {
            title: 'Inquilino',
            dataIndex: ['tenant', 'name'],
            key: 'tenant',
            sorter: (a: IContract, b: IContract) =>
                a.tenant.name.localeCompare(b.tenant.name)
        },
        {
            title: 'Imóvel',
            key: 'property',
            render: (_: unknown, record: IContract) => (
                <span>
                    {record.property.property_name}
                    {record.room_name ? ` (${record.room_name})` : ''}
                </span>
            )
        },
        {
            title: 'Aluguel (R$)',
            dataIndex: 'rent_amount',
            key: 'rent_amount',
            render: (value: number) =>
                new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL'
                }).format(value)
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => (
                <Tag color={status === 'active' ? 'green' : 'red'}>
                    {status === 'active' ? 'Ativo' : 'Inativo'}
                </Tag>
            )
        },
        {
            title: 'Ações',
            key: 'actions',
            align: 'right' as const,
            render: (_: unknown, record: IContract) => (
                <Tooltip title="Editar Contrato">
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
                        placeholder="Buscar por inquilino, imóvel, endereço ou imobiliária..."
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
                            Apenas Contratos Ativos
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

            <TableAdvancedFilters
                isOpen={isAdvancedOpen}
                onApply={handleApplyAdvancedFilters}
                onClear={handleClearAdvancedFilters}
            >
                <AdvancedFilterField label="Inquilino">
                    <Input
                        placeholder="Nome do inquilino"
                        allowClear
                        value={draftFilters.tenant_name}
                        onChange={(e) =>
                            setDraftFilters((prev) => ({
                                ...prev,
                                tenant_name: e.target.value
                            }))
                        }
                    />
                </AdvancedFilterField>
                <AdvancedFilterField label="Proprietário">
                    <Input
                        placeholder="Nome do proprietário"
                        allowClear
                        value={draftFilters.owner_name}
                        onChange={(e) =>
                            setDraftFilters((prev) => ({
                                ...prev,
                                owner_name: e.target.value
                            }))
                        }
                    />
                </AdvancedFilterField>
                <AdvancedFilterField label="Imobiliária">
                    <Input
                        placeholder="Nome da imobiliária"
                        allowClear
                        value={draftFilters.real_estate_name}
                        onChange={(e) =>
                            setDraftFilters((prev) => ({
                                ...prev,
                                real_estate_name: e.target.value
                            }))
                        }
                    />
                </AdvancedFilterField>
                <AdvancedFilterField label="Nome do Imóvel">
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
                <AdvancedFilterField label="Quarto / Unidade">
                    <Input
                        placeholder="Ex: Quarto 101"
                        allowClear
                        value={draftFilters.room_name}
                        onChange={(e) =>
                            setDraftFilters((prev) => ({
                                ...prev,
                                room_name: e.target.value
                            }))
                        }
                    />
                </AdvancedFilterField>
                <AdvancedFilterField label="Tipo de Garantia">
                    <FullWidthSelect
                        placeholder="Todos os tipos"
                        allowClear
                        value={draftFilters.guarantee_type}
                        options={GUARANTEE_TYPE_OPTIONS}
                        onChange={(val) =>
                            setDraftFilters((prev) => ({
                                ...prev,
                                guarantee_type:
                                    typeof val === 'string' ? val : undefined
                            }))
                        }
                    />
                </AdvancedFilterField>
            </TableAdvancedFilters>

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

            <ContractModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchContracts}
                initialData={editingContract}
            />
        </TableContainer>
    );
};
