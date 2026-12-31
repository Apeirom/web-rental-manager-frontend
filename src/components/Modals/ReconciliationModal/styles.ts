import styled from 'styled-components';
import { Alert, Collapse } from 'antd';
import { ApiOutlined, FrownOutlined } from '@ant-design/icons';

export const ModalTitleIcon = styled(ApiOutlined)`
    margin-right: 8px;
    color: ${({ theme }) => theme.colors.blue9};
`;

export const SummaryContainer = styled.div`
    background-color: ${({ theme }) => theme.colors.slate1};
    border: 1px solid ${({ theme }) => theme.colors.slate4};
    border-radius: ${({ theme }) => theme.radii.md};
    padding: ${({ theme }) => theme.space[3]}px;
    margin-bottom: ${({ theme }) => theme.space[4]}px;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: ${({ theme }) => theme.space[3]}px;
    align-items: center;

    @media (max-width: 640px) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
`;

export const SummaryCell = styled.div<{ $alignRight?: boolean }>`
    text-align: ${({ $alignRight }) => ($alignRight ? 'right' : 'left')};
    min-width: 0;

    .label {
        font-size: ${({ theme }) => theme.fontSizes.xs};
        color: ${({ theme }) => theme.colors.slate11};
        margin-bottom: 4px;
        display: block;
    }

    .value {
        font-size: ${({ theme }) => theme.fontSizes.sm};
        font-weight: ${({ theme }) => theme.fontWeights.bold};
        color: ${({ theme }) => theme.colors.slate12};
        word-break: break-word;
    }

    .muted {
        font-weight: ${({ theme }) => theme.fontWeights.regular};
        color: ${({ theme }) => theme.colors.slate9};
    }

    .target-amount {
        color: ${({ theme }) => theme.colors.green9};
        font-size: ${({ theme }) => theme.fontSizes.md};
    }
`;

export const LoadingContainer = styled.div`
    text-align: center;
    padding: 40px 0;
`;

export const StatusAlert = styled(Alert)`
    margin-bottom: ${({ theme }) => theme.space[3]}px;
`;

export const GroupsCollapse = styled(Collapse)`
    background-color: transparent;
    border: none;

    .ant-collapse-item {
        background-color: ${({ theme }) => theme.colors.white};
        border: 1px solid ${({ theme }) => theme.colors.slate4};
        border-radius: ${({ theme }) => theme.radii.md} !important;
        margin-bottom: ${({ theme }) => theme.space[3]}px;
        overflow: hidden;
    }

    .ant-collapse-item:last-child {
        margin-bottom: 0;
    }

    .ant-collapse-header {
        align-items: center !important;
        background-color: ${({ theme }) => theme.colors.slate1};
        padding: 10px 14px !important;
    }

    .ant-collapse-content {
        border-top: 1px solid ${({ theme }) => theme.colors.slate3};
    }

    .ant-collapse-content-box {
        padding: 12px 14px !important;
    }
`;

export const GroupHeaderRow = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    flex-wrap: wrap;
`;

export const GroupHeaderTitle = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: ${({ theme }) => theme.fontWeights.bold};
    color: ${({ theme }) => theme.colors.slate12};
    font-size: ${({ theme }) => theme.fontSizes.sm};
`;

export const CandidateList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 10px;
`;

export const CandidateCard = styled.div<{ $highlight?: boolean }>`
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: ${({ theme }) => theme.space[3]}px;
    padding: ${({ theme }) => theme.space[3]}px;
    border: 1px solid
        ${({ theme, $highlight }) =>
            $highlight ? theme.colors.green6 : theme.colors.slate4};
    background-color: ${({ theme, $highlight }) =>
        $highlight ? theme.colors.green1 : theme.colors.white};
    border-radius: ${({ theme }) => theme.radii.md};
    transition: all 0.2s ease-in-out;

    &:hover {
        border-color: ${({ theme }) => theme.colors.blue6};
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    }
`;

export const DateInfo = styled.div`
    display: flex;
    flex-direction: column;

    small {
        color: ${({ theme }) => theme.colors.slate10};
        text-transform: uppercase;
        font-size: 10px;
        letter-spacing: 0.5px;
    }

    strong {
        font-size: ${({ theme }) => theme.fontSizes.md};
        color: ${({ theme }) => theme.colors.slate12};
    }
`;

export const AmountStack = styled.div`
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 2px;
`;

export const AmountValue = styled.span`
    font-size: ${({ theme }) => theme.fontSizes.md};
    font-weight: 600;
    color: ${({ theme }) => theme.colors.slate12};
`;

export const AmountDelta = styled.span<{ $isPositive: boolean }>`
    font-size: ${({ theme }) => theme.fontSizes.xs};
    font-weight: 600;
    color: ${({ theme, $isPositive }) =>
        $isPositive ? theme.colors.blue9 : theme.colors.red9};
`;

export const EmptyStateContainer = styled.div`
    text-align: center;
    padding: ${({ theme }) => theme.space[5]}px;
    color: ${({ theme }) => theme.colors.slate10};

    p {
        margin-top: 8px;
        font-size: ${({ theme }) => theme.fontSizes.md};
    }
`;

export const EmptyStateIcon = styled(FrownOutlined)`
    font-size: 32px;
    color: ${({ theme }) => theme.colors.orange5 || '#ffc078'};
`;
