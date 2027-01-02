import styled from 'styled-components';
import { InfoCircleOutlined } from '@ant-design/icons';

export const StickySummaryCard = styled.div`
    position: sticky;
    top: 0;
    z-index: 10;
    background-color: rgba(248, 249, 250, 0.95);
    border: 1px solid ${({ theme }) => theme.colors.slate5};
    border-radius: ${({ theme }) => theme.radii.md};
    padding: 12px 16px;
    margin-bottom: 20px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    display: flex;
    justify-content: space-between;
    align-items: center;
    backdrop-filter: blur(8px);
`;

export const SummaryItem = styled.div<{ $alignEnd?: boolean }>`
    display: flex;
    flex-direction: column;
    align-items: ${({ $alignEnd }) => ($alignEnd ? 'flex-end' : 'flex-start')};

    .label {
        font-size: 11px;
        color: ${({ theme }) => theme.colors.slate7};
        text-transform: uppercase;
        font-weight: 600;
        letter-spacing: 0.5px;
    }

    .value {
        font-size: 16px;
        font-weight: 700;
        color: ${({ theme }) => theme.colors.slate10};

        &.positive {
            color: ${({ theme }) => theme.colors.success};
            font-size: 18px;
        }
        &.negative {
            color: ${({ theme }) => theme.colors.danger};
        }
    }
`;

export const HelpIcon = styled(InfoCircleOutlined)`
    margin-left: 4px;
    cursor: help;
`;
