import React, { useState, useEffect, useCallback } from 'react';
import {
    Table,
    Button,
    Input,
    Select,
    Space,
    Tooltip,
    Tag,
    TablePaginationConfig
} from 'antd';
import { PlusOutlined, EditOutlined, ReloadOutlined } from '@ant-design/icons';
import { formatBRL, formatDate } from 'utils/formatters';

import { IGuarantee, GuaranteeTypeEnum } from 'interfaces/guarantee';
import { GuaranteeService } from 'services/guarantee_service';
import { GuaranteeModal } from 'components/Modals/GuaranteeModal';
import {
    AdvancedFilterField,
    AdvancedFiltersToggleButton,
    countActiveFilters,
    normalizeStringFilter,
    TableAdvancedFilters
} from 'components/common/TableAdvancedFilters';
import { FILTER_DEBOUNCE_MS, GUARANTEE_TYPE_OPTIONS } from 'constants/filters';
import { TableContainer, Toolbar, FiltersArea } from '../sharedStyles';

interface GuaranteeAdvancedFiltersState {
    guarantor_name: string;
    guarantor_document_number: string;
    insurance_company: string;
}

const INITIAL_GUARANTEE_ADVANCED_FILTERS: GuaranteeAdvancedFiltersState = {
    guarantor_name: '',
    guarantor_document_number: '',
    insurance_company: ''
};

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

    const activeAdvancedCount = countActiveFilters({
        ...appliedFilters
    });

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

    // Configuração dinâmica das colunas dependendo do tipo
    const columns = [
        {
            title: 'Tipo',
            dataIndex: 'type',
            key: 'type',
            width: 150,
            render: (type: GuaranteeTypeEnum) => {
                const typeMap: Record<
                    GuaranteeTypeEnum,
                    { label: string; color: string }
                > = {
                    deposit: { label: 'Caução', color: 'green' },
                    guarantor: { label: 'Fiador', color: 'blue' },
                    bail_insurance: { label: 'Seguro Fiança', color: 'purple' }
                };
                const config = typeMap[type];
                return <Tag color={config.color}>{config.label}</Tag>;
            }
        },
        {
            title: 'Identificação / Referência',
            key: 'identification',
            render: (_: unknown, record: IGuarantee) => {
                if (record.type === 'guarantor')
                    return <strong>{record.name}</strong>;
                if (record.type === 'bail_insurance')
                    return <strong>{record.insurance_company}</strong>;
                if (record.type === 'deposit') return <em>Depósito Caução</em>;
                return '-';
            }
        },
        {
            title: 'Valor / Documento',
            key: 'value_doc',
            render: (_: unknown, record: IGuarantee) => {
                if (record.type === 'guarantor') return record.document_number;
                if (record.type === 'bail_insurance')
                    return formatBRL(record.value);
                if (record.type === 'deposit') return formatBRL(record.amount);
                return '-';
            }
        },
        {
            title: 'Informação Adicional',
            key: 'extra_info',
            render: (_: unknown, record: IGuarantee) => {
                if (record.type === 'bail_insurance') {
                    return `Válido até: ${record.validity}`;
                }
                if (record.type === 'deposit') {
                    const status = record.paid_in_cash
                        ? 'Dinheiro Vivo'
                        : 'Transferência/Boleto';
                    const date = record.deposit_date
                        ? ` em ${formatDate(record.deposit_date)}`
                        : '';
                    return (
                        <span style={{ color: '#868e96', fontSize: '13px' }}>
                            {status}
                            {date}
                        </span>
                    );
                }
                return '-';
            }
        },
        {
            title: 'Ações',
            key: 'actions',
            align: 'right' as const,
            width: 100,
            render: (_: unknown, record: IGuarantee) => (
                <Tooltip title="Editar">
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
                        placeholder="Buscar por fiador, documento ou seguradora..."
                        allowClear
                        onChange={(e) => {
                            setSearchText(e.target.value);
                            setTableParams((prev) => ({ ...prev, current: 1 }));
                        }}
                        style={{ width: 280 }}
                    />
                    <Select
                        placeholder="Todos os Tipos"
                        allowClear
                        style={{ width: 200 }}
                        onChange={(value) => {
                            setTypeFilter(value || '');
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

            <TableAdvancedFilters
                isOpen={isAdvancedOpen}
                onApply={handleApplyAdvancedFilters}
                onClear={handleClearAdvancedFilters}
            >
                <AdvancedFilterField label="Nome do Fiador">
                    <Input
                        placeholder="Nome do fiador"
                        allowClear
                        value={draftFilters.guarantor_name}
                        onChange={(e) =>
                            setDraftFilters((prev) => ({
                                ...prev,
                                guarantor_name: e.target.value
                            }))
                        }
                    />
                </AdvancedFilterField>
                <AdvancedFilterField label="CPF / CNPJ do Fiador">
                    <Input
                        placeholder="Documento do fiador"
                        allowClear
                        value={draftFilters.guarantor_document_number}
                        onChange={(e) =>
                            setDraftFilters((prev) => ({
                                ...prev,
                                guarantor_document_number: e.target.value
                            }))
                        }
                    />
                </AdvancedFilterField>
                <AdvancedFilterField label="Seguradora">
                    <Input
                        placeholder="Nome da seguradora"
                        allowClear
                        value={draftFilters.insurance_company}
                        onChange={(e) =>
                            setDraftFilters((prev) => ({
                                ...prev,
                                insurance_company: e.target.value
                            }))
                        }
                    />
                </AdvancedFilterField>
            </TableAdvancedFilters>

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
