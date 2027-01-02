import React from 'react';
import { Form } from 'antd';
import { calculateExtractTotals, formatBRL } from 'utils/financial';
import { IFormExtract } from '../types';
import { HeaderContainer, NetBadge } from './styles';

interface ExtractPanelHeaderProps {
    fieldKey: number;
    index: number;
}

export const ExtractPanelHeader: React.FC<ExtractPanelHeaderProps> = ({
    fieldKey,
    index
}) => {
    return (
        <Form.Item shouldUpdate noStyle>
            {(formInstance) => {
                const extract = formInstance.getFieldValue([
                    'extracts',
                    fieldKey
                ]) as IFormExtract;

                const { netTransfer } = calculateExtractTotals(extract || {});
                const isPositive = netTransfer >= 0;

                return (
                    <HeaderContainer>
                        <span>
                            <strong>Extrato {index + 1}</strong>
                        </span>
                        <NetBadge $isPositive={isPositive}>
                            Líquido: {formatBRL(netTransfer)}
                        </NetBadge>
                    </HeaderContainer>
                );
            }}
        </Form.Item>
    );
};
