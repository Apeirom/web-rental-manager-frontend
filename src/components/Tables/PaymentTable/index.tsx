import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Input, Space, Tooltip, Tag } from 'antd';
import type { TablePaginationConfig } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
    PlusOutlined,
    ReloadOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined
} from '@ant-design/icons';
import { IPayment } from 'interfaces/payment';
import { PaymentService } from 'services/payment_service';
import { PaymentModal } from 'components/Modals/PaymentModal';
import {
    AdvancedFilterField,
    AdvancedFiltersToggleButton,
    countActiveFilters,
    normalizeStringFilter,
    TableAdvancedFilters
} from 'components/common/TableAdvancedFilters';
import { FullWidthInputNumber } from 'components/common/TableAdvancedFilters/styles';
import { FILTER_DEBOUNCE_MS } from 'constants/filters';
import { TableContainer, Toolbar, FiltersArea } from '../sharedStyles';
import { FilterRangePicker, FilterSelect, StyledEditIcon } from './styles';

interface PaymentAdvancedFiltersState {
    min_amount?: number;
    max_amount?: number;
    tenant_name: string;
    owner_name: string;
    real_estate_name: string;
    property_name: string;
    property_address: string;
}

const INITIAL_PAYMENT_ADVANCED_FILTERS: PaymentAdvancedFiltersState = {
    min_amount: undefined,
    max_amount: undefined,
    tenant_name: '',
    owner_name: '',
    real_estate_name: '',
    property_name: '',
    property_address: ''
};

export const PaymentTable: React.FC = () => {
    const [payments, setPayments] = useState<IPayment[]>([]);
    const [total, setTotal] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(false);
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [editingPayment, setEditingPayment] = useState<IPayment | null>(null);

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

    const activeAdvancedCount = countActiveFilters({
        ...appliedFilters
    });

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

    const columns: ColumnsType<IPayment> = [
        {
            title: 'Data do Pagamento',
            dataIndex: 'payment_date',
            key: 'payment_date',
            render: (date: string) =>
                new Date(`${date}T12:00:00Z`).toLocaleDateString('pt-BR')
        },
        {
            title: 'Valor Recebido',
            dataIndex: 'amount',
            key: 'amount',
            render: (val: number) =>
                new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL'
                }).format(val)
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => (
                <Tag
                    color={status === 'linked' ? 'success' : 'warning'}
                    icon={
                        status === 'linked' ? (
                            <CheckCircleOutlined />
                        ) : (
                            <ClockCircleOutlined />
                        )
                    }
                >
                    {status === 'linked' ? 'Conciliado' : 'Pendente'}
                </Tag>
            )
        },
        {
            title: 'Ações',
            key: 'actions',
            align: 'right',
            render: (_, record: IPayment) => (
                <Tooltip title="Editar Pagamento">
                    <Button
                        type="text"
                        icon={<StyledEditIcon />}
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
                                setStatusFilter(val as string | null);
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

            <TableAdvancedFilters
                isOpen={isAdvancedOpen}
                onApply={handleApplyAdvancedFilters}
                onClear={handleClearAdvancedFilters}
            >
                <AdvancedFilterField label="Valor Mínimo (R$)">
                    <FullWidthInputNumber
                        placeholder="0,00"
                        min={0}
                        decimalSeparator=","
                        value={draftFilters.min_amount}
                        onChange={(val) =>
                            setDraftFilters((prev) => ({
                                ...prev,
                                min_amount:
                                    typeof val === 'number' ? val : undefined
                            }))
                        }
                    />
                </AdvancedFilterField>
                <AdvancedFilterField label="Valor Máximo (R$)">
                    <FullWidthInputNumber
                        placeholder="0,00"
                        min={0}
                        decimalSeparator=","
                        value={draftFilters.max_amount}
                        onChange={(val) =>
                            setDraftFilters((prev) => ({
                                ...prev,
                                max_amount:
                                    typeof val === 'number' ? val : undefined
                            }))
                        }
                    />
                </AdvancedFilterField>
                <AdvancedFilterField label="Inquilino (extrato vinculado)">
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
                <AdvancedFilterField label="Proprietário (extrato vinculado)">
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
                <AdvancedFilterField label="Imobiliária (extrato vinculado)">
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
                <AdvancedFilterField label="Imóvel (extrato vinculado)">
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
                <AdvancedFilterField label="Endereço (extrato vinculado)">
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
            <PaymentModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchPayments}
                initialData={editingPayment}
            />
        </TableContainer>
    );
};
