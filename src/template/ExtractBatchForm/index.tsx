import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { Form, Button, message, Tooltip, Collapse, Spin, Result } from 'antd';
import {
    ArrowLeftOutlined,
    PlusOutlined,
    DeleteOutlined,
    SaveOutlined
} from '@ant-design/icons';
import type { UploadChangeParam } from 'antd/es/upload';
import type { UploadFile } from 'antd/es/upload/interface';
import dayjs from 'dayjs';

import { DashboardLayout } from 'components/DashboardLayout';
import {
    EXTRACT_ITEM_CATEGORIES,
    DUPLICATE_EXTRACT_ERROR_CODE,
    TRANSFER_DATE_ISO_FORMAT,
    TRANSFER_DATE_DISPLAY_FORMAT,
    CONTROL_EXTRACTS_ROUTE
} from 'constants/extract';
import { IExtractBatch, IExtractBatchPayload } from 'interfaces/extract_batch';
import { IExtractItemPayload } from 'interfaces/extract_item';
import { assertExtractBatch, assertExtractItem } from 'utils/extractValidation';
import { ExtractBatchService } from 'services/extract_service';
import {
    notifyApiError,
    extractApiErrorCode,
    extractApiErrorMessage,
    extractApiErrorData
} from 'utils/error_handler';
import {
    IFormValues,
    IFormExtract,
    IFixedItems
} from 'components/ExtractBatch/types';
import { ExtractPanelHeader } from 'components/ExtractBatch/ExtractPanelHeader';
import { ExtractBatchTotals } from 'components/ExtractBatch/ExtractBatchTotals';
import { ExtractItemFields } from 'components/ExtractBatch/ExtractItemFields';
import { PdfUploader } from 'components/ExtractBatch/PdfUploader';
import {
    DuplicateExtractModal,
    IDuplicateExtractDetails
} from 'components/Modals/DuplicateExtractModal';
import {
    PageWrapper,
    PageHeader,
    HeaderLeft,
    TitleGroup,
    PageTitle,
    PageSubtitle,
    HeaderActions,
    SplitLayout,
    LeftPane,
    RightPane,
    BatchMetaCard,
    FullWidthDatePicker,
    StyledCollapse,
    AddExtractButton,
    CenterStateContainer
} from './styles';

interface ExtractBatchFormTemplateProps {
    batchKey?: string;
}

const createDefaultExtract = (): IFormExtract => ({
    contract_key: '',
    month_ref: new Date().getMonth() + 1,
    year_ref: new Date().getFullYear(),
    fixedItems: {},
    dynamicCredits: [],
    dynamicDebits: []
});

const buildExtractBatchPayload = (
    values: IFormValues,
    isNewFile: boolean,
    pdfPreviewUrl: string | null,
    isEditMode: boolean,
    validateItems: boolean
): IExtractBatchPayload => {
    const finalExtracts = values.extracts
        .filter((ext: IFormExtract) =>
            Boolean(ext && Object.keys(ext).length > 0)
        )
        .map((extract, extractIndex) => {
            const allItems: IExtractItemPayload[] = [];

            if (extract.fixedItems) {
                Object.entries(extract.fixedItems).forEach(([key, amount]) => {
                    if (amount && amount > 0) {
                        const category =
                            key as keyof typeof EXTRACT_ITEM_CATEGORIES;
                        const rule = EXTRACT_ITEM_CATEGORIES[category];

                        allItems.push({
                            category,
                            description: rule.description,
                            amount,
                            is_credit: rule.is_credit as boolean,
                            is_withheld_at_source:
                                rule.is_withheld_at_source as boolean
                        });
                    }
                });
            }

            if (extract.dynamicCredits) {
                extract.dynamicCredits.forEach((item) => {
                    if (item.amount && item.amount > 0) {
                        allItems.push(item);
                    }
                });
            }

            if (extract.dynamicDebits) {
                extract.dynamicDebits.forEach((item) => {
                    if (item.amount && item.amount > 0) {
                        allItems.push(item);
                    }
                });
            }

            if (validateItems) {
                allItems.forEach((item, itemIndex) => {
                    assertExtractItem(
                        item,
                        `extracts[${extractIndex}].items[${itemIndex}]`
                    );
                });
            }

            return {
                key: extract.key,
                contract_key: extract.contract_key,
                month_ref: extract.month_ref,
                year_ref: extract.year_ref,
                items: allItems
            };
        });

    let filePathPayload: string | null | undefined;
    if (isNewFile) {
        if (pdfPreviewUrl) {
            filePathPayload = undefined;
        } else {
            filePathPayload = isEditMode ? '' : null;
        }
    }

    const transferDatePayload = values.transfer_date
        ? values.transfer_date.format(TRANSFER_DATE_ISO_FORMAT)
        : null;

    return {
        extracts: finalExtracts,
        file_path: filePathPayload,
        transfer_date: transferDatePayload
    };
};

const ExtractBatchFormTemplate: React.FC<ExtractBatchFormTemplateProps> = ({
    batchKey
}) => {
    const router = useRouter();
    const isEditMode = Boolean(batchKey);

    const [form] = Form.useForm<IFormValues>();
    const [initialData, setInitialData] = useState<IExtractBatch | null>(null);
    const [loadingInitial, setLoadingInitial] = useState<boolean>(isEditMode);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [saving, setSaving] = useState<boolean>(false);

    const [activeKeys, setActiveKeys] = useState<string[]>(['0']);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
    const [isNewFile, setIsNewFile] = useState<boolean>(false);

    const [duplicateModalOpen, setDuplicateModalOpen] = useState(false);
    const [pendingBatchPayload, setPendingBatchPayload] =
        useState<IExtractBatchPayload | null>(null);
    const [conflictDetails, setConflictDetails] =
        useState<IDuplicateExtractDetails | null>(null);
    const [confirmingDuplicate, setConfirmingDuplicate] = useState(false);

    const revokeBlobPreview = useCallback((url: string | null) => {
        if (url && url.startsWith('blob:')) {
            URL.revokeObjectURL(url);
        }
    }, []);

    useEffect(() => {
        let isMounted = true;

        const populateFormFromBatch = (batch: IExtractBatch) => {
            assertExtractBatch(batch);
            const mappedExtracts: IFormExtract[] = batch.extracts.map(
                (extract) => {
                    const fixedItems: IFixedItems = {};
                    const dynamicCredits: IExtractItemPayload[] = [];
                    const dynamicDebits: IExtractItemPayload[] = [];

                    extract.items.forEach((item) => {
                        if (
                            EXTRACT_ITEM_CATEGORIES[item.category].kind ===
                            'fixed'
                        ) {
                            fixedItems[item.category] = item.amount;
                        } else if (item.is_credit) {
                            dynamicCredits.push({ ...item });
                        } else {
                            dynamicDebits.push({ ...item });
                        }
                    });

                    return {
                        key: extract.key,
                        contract_key: extract.contract.key,
                        month_ref: extract.month_ref,
                        year_ref: extract.year_ref,
                        fixedItems,
                        dynamicCredits,
                        dynamicDebits
                    };
                }
            );

            form.setFieldsValue({
                transfer_date: batch.transfer_date
                    ? dayjs(batch.transfer_date)
                    : null,
                extracts: mappedExtracts
            });
            setPdfPreviewUrl(batch.file_path || null);
            setSelectedFile(null);
            setIsNewFile(false);
            setActiveKeys(['0']);
        };

        const initializePage = async () => {
            if (batchKey) {
                setLoadingInitial(true);
                setLoadError(null);
                try {
                    const batch = await ExtractBatchService.getByKey(batchKey);
                    if (!isMounted) return;
                    setInitialData(batch);
                    populateFormFromBatch(batch);
                } catch (error: unknown) {
                    if (!isMounted) return;
                    const errorMessage = await extractApiErrorMessage(
                        error,
                        'Não foi possível carregar os dados do lote de repasse.'
                    );
                    setLoadError(errorMessage);
                    await notifyApiError(error, errorMessage);
                } finally {
                    if (isMounted) setLoadingInitial(false);
                }
            } else {
                setInitialData(null);
                setLoadError(null);
                setLoadingInitial(false);
                form.resetFields();
                form.setFieldsValue({
                    transfer_date: null,
                    extracts: [createDefaultExtract()]
                });
                setSelectedFile(null);
                setPdfPreviewUrl(null);
                setIsNewFile(false);
                setActiveKeys(['0']);
            }
        };

        initializePage();

        return () => {
            isMounted = false;
        };
    }, [batchKey, form]);

    useEffect(() => {
        return () => {
            revokeBlobPreview(pdfPreviewUrl);
        };
    }, [pdfPreviewUrl, revokeBlobPreview]);

    const handleBackToExtracts = () => {
        revokeBlobPreview(pdfPreviewUrl);
        router.push(CONTROL_EXTRACTS_ROUTE);
    };

    const handleFileChange = (info: UploadChangeParam<UploadFile>): void => {
        const file = info.file as unknown as File;
        if (file) {
            revokeBlobPreview(pdfPreviewUrl);
            setSelectedFile(file);
            setPdfPreviewUrl(URL.createObjectURL(file));
            setIsNewFile(true);
        }
    };

    const handleRemoveFile = (): void => {
        revokeBlobPreview(pdfPreviewUrl);
        setSelectedFile(null);
        setPdfPreviewUrl(null);
        setIsNewFile(true);
    };

    const handleSubmit = async (values: IFormValues): Promise<void> => {
        setSaving(true);
        try {
            const payload = buildExtractBatchPayload(
                values,
                isNewFile,
                pdfPreviewUrl,
                isEditMode,
                true
            );

            let savedBatch: IExtractBatch;
            if (initialData) {
                savedBatch = await ExtractBatchService.update(
                    initialData.key,
                    payload
                );
                message.success('Lote atualizado com sucesso!');
            } else {
                savedBatch = await ExtractBatchService.create(payload);
                message.success('Lote gerado com sucesso!');
            }

            if (isNewFile && selectedFile) {
                await ExtractBatchService.uploadReceipt(
                    savedBatch.key,
                    selectedFile
                );
                message.success('Comprovante anexado ao lote!');
            }

            handleBackToExtracts();
        } catch (error: unknown) {
            const errorCode = extractApiErrorCode(error);
            if (errorCode === DUPLICATE_EXTRACT_ERROR_CODE && !initialData) {
                const errorData = extractApiErrorData(error);
                const rawErrorMsg = await extractApiErrorMessage(
                    error,
                    'Extrato duplicado detectado.'
                );
                const detailsPayload = errorData?.details;
                setConflictDetails({
                    tenantName: detailsPayload?.tenant_name as
                        | string
                        | undefined,
                    propertyName: detailsPayload?.property_name as
                        | string
                        | undefined,
                    monthRef: detailsPayload?.month_ref as number | undefined,
                    yearRef: detailsPayload?.year_ref as number | undefined,
                    duplicateType: detailsPayload?.duplicate_type as
                        | 'database'
                        | 'intra_batch'
                        | undefined,
                    rawMessage: errorData?.translation || rawErrorMsg
                });

                setPendingBatchPayload(
                    buildExtractBatchPayload(
                        values,
                        isNewFile,
                        pdfPreviewUrl,
                        isEditMode,
                        false
                    )
                );
                setDuplicateModalOpen(true);
            } else {
                await notifyApiError(
                    error,
                    'Erro ao salvar o lote de repasse.'
                );
            }
        } finally {
            setSaving(false);
        }
    };

    const handleConfirmDuplicate = async (): Promise<void> => {
        if (!pendingBatchPayload) return;
        setConfirmingDuplicate(true);
        try {
            const confirmedPayload: IExtractBatchPayload = {
                ...pendingBatchPayload,
                confirm_duplicate: true
            };
            const savedBatch = await ExtractBatchService.create(
                confirmedPayload
            );
            message.success('Lote gerado com sucesso!');

            if (isNewFile && selectedFile) {
                await ExtractBatchService.uploadReceipt(
                    savedBatch.key,
                    selectedFile
                );
                message.success('Comprovante anexado ao lote!');
            }

            setDuplicateModalOpen(false);
            setPendingBatchPayload(null);
            handleBackToExtracts();
        } catch (error: unknown) {
            await notifyApiError(
                error,
                'Erro ao registrar lote com extratos duplicados.'
            );
        } finally {
            setConfirmingDuplicate(false);
        }
    };

    const handleCloseDuplicateModal = (): void => {
        setDuplicateModalOpen(false);
        setPendingBatchPayload(null);
        setConflictDetails(null);
    };

    const renderContent = () => {
        if (loadingInitial) {
            return (
                <CenterStateContainer>
                    <Spin size="large" />
                    <span>Carregando dados do lote...</span>
                </CenterStateContainer>
            );
        }

        if (loadError) {
            return (
                <CenterStateContainer>
                    <Result
                        status="error"
                        title="Erro ao carregar lote de repasse"
                        subTitle={loadError}
                        extra={
                            <Button
                                type="primary"
                                onClick={handleBackToExtracts}
                            >
                                Voltar para Extratos
                            </Button>
                        }
                    />
                </CenterStateContainer>
            );
        }

        return (
            <SplitLayout>
                <LeftPane>
                    <PdfUploader
                        pdfPreviewUrl={pdfPreviewUrl}
                        onFileChange={handleFileChange}
                        onRemoveFile={handleRemoveFile}
                    />
                </LeftPane>

                <RightPane>
                    <Form form={form} layout="vertical" onFinish={handleSubmit}>
                        <ExtractBatchTotals />

                        <BatchMetaCard>
                            <Form.Item
                                label="Data do Repasse (Opcional)"
                                name="transfer_date"
                            >
                                <FullWidthDatePicker
                                    format={TRANSFER_DATE_DISPLAY_FORMAT}
                                    placeholder="Selecione a data do repasse"
                                    allowClear
                                />
                            </Form.Item>
                        </BatchMetaCard>

                        <Form.List name="extracts">
                            {(fields, { add, remove }) => (
                                <>
                                    <StyledCollapse
                                        activeKey={activeKeys}
                                        onChange={(keys) =>
                                            setActiveKeys(
                                                Array.isArray(keys)
                                                    ? keys
                                                    : [keys]
                                            )
                                        }
                                    >
                                        {fields.map(({ key, name }) => (
                                            <Collapse.Panel
                                                key={key.toString()}
                                                header={
                                                    <ExtractPanelHeader
                                                        fieldKey={name}
                                                        index={name}
                                                    />
                                                }
                                                extra={
                                                    fields.length > 1 && (
                                                        <Tooltip title="Remover este extrato do lote">
                                                            <Button
                                                                type="text"
                                                                danger
                                                                icon={
                                                                    <DeleteOutlined />
                                                                }
                                                                onClick={(
                                                                    e
                                                                ) => {
                                                                    e.stopPropagation();
                                                                    remove(
                                                                        name
                                                                    );
                                                                }}
                                                            />
                                                        </Tooltip>
                                                    )
                                                }
                                            >
                                                <ExtractItemFields
                                                    fieldKey={name}
                                                />
                                            </Collapse.Panel>
                                        ))}
                                    </StyledCollapse>

                                    <AddExtractButton
                                        type="dashed"
                                        onClick={() => {
                                            add(createDefaultExtract());
                                            setActiveKeys([
                                                ...activeKeys,
                                                fields.length.toString()
                                            ]);
                                        }}
                                        block
                                        icon={<PlusOutlined />}
                                    >
                                        Adicionar outro contrato a este lote
                                    </AddExtractButton>
                                </>
                            )}
                        </Form.List>
                    </Form>
                </RightPane>
            </SplitLayout>
        );
    };

    return (
        <DashboardLayout>
            <PageWrapper>
                <PageHeader>
                    <HeaderLeft>
                        <Button
                            icon={<ArrowLeftOutlined />}
                            onClick={handleBackToExtracts}
                        >
                            Voltar
                        </Button>
                        <TitleGroup>
                            <PageTitle>
                                {isEditMode
                                    ? 'Editar Lote de Repasse'
                                    : 'Novo Lote de Repasse'}
                            </PageTitle>
                            <PageSubtitle>
                                Anexe o comprovante PDF e preencha os extratos
                                vinculados ao lote.
                            </PageSubtitle>
                        </TitleGroup>
                    </HeaderLeft>

                    <HeaderActions>
                        <Button
                            onClick={handleBackToExtracts}
                            disabled={saving}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="primary"
                            icon={<SaveOutlined />}
                            onClick={() => form.submit()}
                            loading={saving}
                            disabled={loadingInitial || Boolean(loadError)}
                        >
                            Salvar Lote
                        </Button>
                    </HeaderActions>
                </PageHeader>

                {renderContent()}
            </PageWrapper>

            <DuplicateExtractModal
                isOpen={duplicateModalOpen}
                onClose={handleCloseDuplicateModal}
                onConfirm={handleConfirmDuplicate}
                details={conflictDetails}
                loading={confirmingDuplicate}
            />
        </DashboardLayout>
    );
};

export default ExtractBatchFormTemplate;
