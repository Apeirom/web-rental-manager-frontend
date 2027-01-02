import styled from 'styled-components';
import { Form, InputNumber, Radio, Select, Space } from 'antd';

export const FormRow = styled.div`
    display: flex;
    gap: 16px;
    width: 100%;
`;

export const FlexItem = styled(Form.Item)`
    flex: 1;
    .ant-input-number {
        width: 100%;
    }
`;

export const FullWidthInputNumber = styled(InputNumber)`
    width: 100%;
`;

export const FullWidthSelect = styled(Select)`
    width: 100%;
`;

export const FullWidthSpace = styled(Space)`
    width: 100%;
`;

export const FullWidthRadioGroup = styled(Radio.Group)`
    width: 100%;
`;

export const HalfWidthRadioButton = styled(Radio.Button)`
    width: 50%;
    text-align: center;
`;

export const FieldLabel = styled.div`
    margin-bottom: 4px;
    font-weight: 500;
`;

export const SectionTitle = styled.div`
    border-bottom: 1px solid ${({ theme }) => theme.colors.slate3};
    margin: 16px 0;
    padding-bottom: 8px;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.slate9};
`;

export const DynamicItemList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 12px;
`;

export const DynamicItemRow = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: ${({ theme }) => theme.colors.slate2};
    padding: 8px 12px;
    border-radius: 6px;
    border: 1px solid ${({ theme }) => theme.colors.slate4};
    font-size: 13px;
    gap: 12px;

    > span:first-child {
        flex: 1;
    }

    > span:nth-child(2) {
        flex: none;
        white-space: nowrap;
        font-weight: 500;
    }

    .delete-icon {
        flex: none;
        color: ${({ theme }) => theme.colors.danger};
        cursor: pointer;
        padding: 4px;
        transition: opacity 0.2s;

        &:hover {
            opacity: 0.7;
        }
    }
`;
