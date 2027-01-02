import React from 'react';
import { Form, Tooltip } from 'antd';
import { calculateExtractTotals, formatBRL } from 'utils/financial';
import { IFormExtract } from '../types';
import { StickySummaryCard, SummaryItem, HelpIcon } from './styles';

export const ExtractBatchTotals: React.FC = () => {
    return (
        <Form.Item shouldUpdate noStyle>
            {(formInstance) => {
                const extracts: IFormExtract[] =
                    formInstance.getFieldValue('extracts') || [];

                let totalAdminFee = 0;
                let totalNetTransfer = 0;

                extracts.forEach((ext) => {
                    if (ext) {
                        const { adminFee, netTransfer } =
                            calculateExtractTotals(ext);
                        totalAdminFee += adminFee;
                        totalNetTransfer += netTransfer;
                    }
                });

                return (
                    <StickySummaryCard>
                        <SummaryItem>
                            <span className="label">
                                Taxa Adm (Soma do Lote)
                                <Tooltip title="Soma das taxas de administração preenchidas no formulário">
                                    <HelpIcon />
                                </Tooltip>
                            </span>
                            <span className="value negative">
                                - {formatBRL(totalAdminFee)}
                            </span>
                        </SummaryItem>
                        <SummaryItem $alignEnd>
                            <span className="label">
                                Líquido Total Esperado
                            </span>
                            <span className="value positive">
                                {formatBRL(totalNetTransfer)}
                            </span>
                        </SummaryItem>
                    </StickySummaryCard>
                );
            }}
        </Form.Item>
    );
};
