import React, { useState } from 'react';
import { Form, Input, InputNumber, Button, Modal, message } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import {
    EXTRACT_DYNAMIC_CATEGORY_OPTIONS,
    EXTRACT_ITEM_CATEGORIES,
    ExtractItemCategory
} from 'constants/extract';
import { parseCurrencyInput } from 'utils/formatters';
import { formatBRL } from 'utils/financial';
import { ContractDropdown } from 'components/Dropdowns/ContractDropdown';
import {
    FormRow,
    FlexItem,
    FullWidthInputNumber,
    FullWidthSelect,
    FullWidthSpace,
    FullWidthRadioGroup,
    HalfWidthRadioButton,
    FieldLabel,
    SectionTitle,
    DynamicItemList,
    DynamicItemRow
} from './styles';

interface ExtractItemFieldsProps {
    fieldKey: number;
}

interface NewItemState {
    category: ExtractItemCategory;
    description: string;
    amount: number;
    is_credit: boolean;
    is_withheld_at_source: boolean;
}

const createNewItem = (isCredit: boolean): NewItemState => ({
    category: 'others',
    description: '',
    amount: 0,
    is_credit: isCredit,
    is_withheld_at_source: !isCredit
});

export const ExtractItemFields: React.FC<ExtractItemFieldsProps> = ({
    fieldKey
}) => {
    const form = Form.useFormInstance();

    const [modalConfig, setModalConfig] = useState<{
        visible: boolean;
        isCredit: boolean;
        addFn: ((val: NewItemState) => void) | null;
    }>({ visible: false, isCredit: true, addFn: null });

    const [newItem, setNewItem] = useState<NewItemState>(createNewItem(true));

    const openModal = (
        isCredit: boolean,
        addFn: (val: NewItemState) => void
    ) => {
        setNewItem(createNewItem(isCredit));
        setModalConfig({ visible: true, isCredit, addFn });
    };

    const handleAddItem = () => {
        if (!newItem.description) {
            message.warning('Preencha a descrição do item');
            return;
        }
        if (newItem.amount <= 0) {
            message.warning('O valor deve ser maior que zero');
            return;
        }

        if (modalConfig.addFn) modalConfig.addFn(newItem);
        setModalConfig({ ...modalConfig, visible: false });
    };

    const handleCategoryChange = (value: unknown) => {
        const category = value as ExtractItemCategory;
        const categoryDefinition = EXTRACT_ITEM_CATEGORIES[category];
        setNewItem((current) => {
            const shouldUpdateDescription =
                !current.description ||
                Object.values(EXTRACT_ITEM_CATEGORIES).some(
                    (item) => item.description === current.description
                );

            return {
                ...current,
                category,
                description: shouldUpdateDescription
                    ? categoryDefinition.description
                    : current.description,
                is_withheld_at_source:
                    categoryDefinition.is_withheld_at_source !== null &&
                    categoryDefinition.is_withheld_at_source !== undefined
                        ? categoryDefinition.is_withheld_at_source
                        : current.is_withheld_at_source
            };
        });
    };

    return (
        <>
            <Form.Item name={[fieldKey, 'key']} hidden>
                <Input />
            </Form.Item>

            <Form.Item
                name={[fieldKey, 'contract_key']}
                rules={[{ required: true, message: 'Selecione o contrato' }]}
            >
                <ContractDropdown label="Contrato Vinculado" />
            </Form.Item>

            <FormRow>
                <FlexItem label="Mês Ref." name={[fieldKey, 'month_ref']}>
                    <FullWidthInputNumber min={1} max={12} />
                </FlexItem>
                <FlexItem label="Ano Ref." name={[fieldKey, 'year_ref']}>
                    <FullWidthInputNumber min={1950} />
                </FlexItem>
            </FormRow>

            <SectionTitle>Composição de Receitas</SectionTitle>
            <FormRow>
                <FlexItem
                    label="Aluguel (R$)"
                    name={[fieldKey, 'fixedItems', 'rent']}
                >
                    <FullWidthInputNumber
                        min={0}
                        precision={2}
                        decimalSeparator=","
                        parser={parseCurrencyInput}
                    />
                </FlexItem>
                <FlexItem
                    label="Multa (R$)"
                    name={[fieldKey, 'fixedItems', 'penalty']}
                >
                    <FullWidthInputNumber
                        min={0}
                        precision={2}
                        decimalSeparator=","
                        parser={parseCurrencyInput}
                    />
                </FlexItem>
                <FlexItem
                    label="Juros (R$)"
                    name={[fieldKey, 'fixedItems', 'interest']}
                >
                    <FullWidthInputNumber
                        min={0}
                        precision={2}
                        decimalSeparator=","
                        parser={parseCurrencyInput}
                    />
                </FlexItem>
            </FormRow>

            <Form.List name={[fieldKey, 'dynamicCredits']}>
                {(fields, { add, remove }) => (
                    <>
                        <DynamicItemList>
                            {fields.map((field) => {
                                const item = form.getFieldValue([
                                    'extracts',
                                    fieldKey,
                                    'dynamicCredits',
                                    field.name
                                ]);
                                if (!item) return null;
                                return (
                                    <DynamicItemRow key={field.key}>
                                        <Form.Item
                                            name={[field.name, 'category']}
                                            hidden
                                        >
                                            <Input />
                                        </Form.Item>
                                        <Form.Item
                                            name={[field.name, 'description']}
                                            hidden
                                        >
                                            <Input />
                                        </Form.Item>
                                        <Form.Item
                                            name={[field.name, 'amount']}
                                            hidden
                                        >
                                            <InputNumber />
                                        </Form.Item>
                                        <Form.Item
                                            name={[field.name, 'is_credit']}
                                            hidden
                                        >
                                            <Input />
                                        </Form.Item>
                                        <Form.Item
                                            name={[
                                                field.name,
                                                'is_withheld_at_source'
                                            ]}
                                            hidden
                                        >
                                            <Input />
                                        </Form.Item>

                                        <span>{item.description}</span>
                                        <span>{formatBRL(item.amount)}</span>
                                        <DeleteOutlined
                                            onClick={() => remove(field.name)}
                                            className="delete-icon"
                                        />
                                    </DynamicItemRow>
                                );
                            })}
                        </DynamicItemList>
                        <Button
                            type="dashed"
                            icon={<PlusOutlined />}
                            onClick={() => openModal(true, add)}
                            block
                        >
                            Adicionar Receita
                        </Button>
                    </>
                )}
            </Form.List>

            <SectionTitle>Custos e Repasses</SectionTitle>
            <FormRow>
                <FlexItem
                    label="IPTU (R$)"
                    name={[fieldKey, 'fixedItems', 'iptu']}
                >
                    <FullWidthInputNumber
                        min={0}
                        precision={2}
                        decimalSeparator=","
                        parser={parseCurrencyInput}
                    />
                </FlexItem>
                <FlexItem
                    label="Água (R$)"
                    name={[fieldKey, 'fixedItems', 'water']}
                >
                    <FullWidthInputNumber
                        min={0}
                        precision={2}
                        decimalSeparator=","
                        parser={parseCurrencyInput}
                    />
                </FlexItem>
            </FormRow>
            <FormRow>
                <FlexItem
                    label="Taxa de Adm (R$)"
                    name={[fieldKey, 'fixedItems', 'administration_fee']}
                >
                    <FullWidthInputNumber
                        min={0}
                        precision={2}
                        decimalSeparator=","
                        parser={parseCurrencyInput}
                    />
                </FlexItem>
                <FlexItem
                    label="Taxa Bancária (R$)"
                    name={[fieldKey, 'fixedItems', 'bank_fee']}
                >
                    <FullWidthInputNumber
                        min={0}
                        precision={2}
                        decimalSeparator=","
                        parser={parseCurrencyInput}
                    />
                </FlexItem>
            </FormRow>

            <Form.List name={[fieldKey, 'dynamicDebits']}>
                {(fields, { add, remove }) => (
                    <>
                        <DynamicItemList>
                            {fields.map((field) => {
                                const item = form.getFieldValue([
                                    'extracts',
                                    fieldKey,
                                    'dynamicDebits',
                                    field.name
                                ]);
                                if (!item) return null;
                                return (
                                    <DynamicItemRow key={field.key}>
                                        <Form.Item
                                            name={[field.name, 'category']}
                                            hidden
                                        >
                                            <Input />
                                        </Form.Item>
                                        <Form.Item
                                            name={[field.name, 'description']}
                                            hidden
                                        >
                                            <Input />
                                        </Form.Item>
                                        <Form.Item
                                            name={[field.name, 'amount']}
                                            hidden
                                        >
                                            <InputNumber />
                                        </Form.Item>
                                        <Form.Item
                                            name={[field.name, 'is_credit']}
                                            hidden
                                        >
                                            <Input />
                                        </Form.Item>
                                        <Form.Item
                                            name={[
                                                field.name,
                                                'is_withheld_at_source'
                                            ]}
                                            hidden
                                        >
                                            <Input />
                                        </Form.Item>

                                        <span>
                                            {item.description} (
                                            {item.is_withheld_at_source
                                                ? 'Retido'
                                                : 'Repassado'}
                                            )
                                        </span>
                                        <span>{formatBRL(item.amount)}</span>
                                        <DeleteOutlined
                                            onClick={() => remove(field.name)}
                                            className="delete-icon"
                                        />
                                    </DynamicItemRow>
                                );
                            })}
                        </DynamicItemList>
                        <Button
                            type="dashed"
                            icon={<PlusOutlined />}
                            onClick={() => openModal(false, add)}
                            block
                        >
                            Adicionar Despesa
                        </Button>
                    </>
                )}
            </Form.List>

            <Modal
                title={
                    modalConfig.isCredit
                        ? 'Adicionar Receita'
                        : 'Adicionar Despesa'
                }
                open={modalConfig.visible}
                onOk={handleAddItem}
                onCancel={() =>
                    setModalConfig({ ...modalConfig, visible: false })
                }
                destroyOnClose
                okText="Adicionar"
                cancelText="Cancelar"
            >
                <FullWidthSpace direction="vertical">
                    <div>
                        <FieldLabel>Categoria</FieldLabel>
                        <FullWidthSelect
                            value={newItem.category}
                            onChange={handleCategoryChange}
                            options={EXTRACT_DYNAMIC_CATEGORY_OPTIONS}
                        />
                    </div>
                    <div>
                        <FieldLabel>Descrição</FieldLabel>
                        <Input
                            value={newItem.description}
                            onChange={(event) =>
                                setNewItem((current) => ({
                                    ...current,
                                    description: event.target.value
                                }))
                            }
                        />
                    </div>
                    <div>
                        <FieldLabel>Valor (R$)</FieldLabel>
                        <FullWidthInputNumber
                            min={0}
                            precision={2}
                            decimalSeparator=","
                            parser={parseCurrencyInput}
                            value={newItem.amount}
                            onChange={(amount) =>
                                setNewItem((current) => ({
                                    ...current,
                                    amount:
                                        typeof amount === 'number' ? amount : 0
                                }))
                            }
                        />
                    </div>
                    <div>
                        <FieldLabel>Comportamento do Valor</FieldLabel>
                        <FullWidthRadioGroup
                            value={newItem.is_withheld_at_source}
                            onChange={(event) =>
                                setNewItem((current) => ({
                                    ...current,
                                    is_withheld_at_source: Boolean(
                                        event.target.value
                                    )
                                }))
                            }
                        >
                            <HalfWidthRadioButton value>
                                Retido na Fonte
                            </HalfWidthRadioButton>
                            <HalfWidthRadioButton value={false}>
                                Repassado
                            </HalfWidthRadioButton>
                        </FullWidthRadioGroup>
                    </div>
                </FullWidthSpace>
            </Modal>
        </>
    );
};
