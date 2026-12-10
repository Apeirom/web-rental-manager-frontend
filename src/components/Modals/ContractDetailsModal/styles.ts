import styled from 'styled-components';

export const ModalSections = styled.div`
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.space[3]}px;
`;

export const SummaryBanner = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: ${({ theme }) => theme.space[2]}px;
    padding: ${({ theme }) => theme.space[3]}px;
    background-color: ${({ theme }) => theme.colors.slate1};
    border: 1px solid ${({ theme }) => theme.colors.slate3};
    border-radius: ${({ theme }) => theme.radii.md};
`;

export const SummaryMetric = styled.div`
    display: flex;
    flex-direction: column;
    gap: 2px;
`;

export const SummaryLabel = styled.span`
    font-size: ${({ theme }) => theme.fontSizes.xs};
    color: ${({ theme }) => theme.colors.slate7};
`;

export const SummaryValue = styled.span`
    font-size: ${({ theme }) => theme.fontSizes.lg};
    font-weight: ${({ theme }) => theme.fontWeights.bold};
    color: ${({ theme }) => theme.colors.slate10};
`;

export const SectionCard = styled.div`
    border: 1px solid ${({ theme }) => theme.colors.slate3};
    border-radius: ${({ theme }) => theme.radii.md};
    padding: ${({ theme }) => theme.space[3]}px;
    background-color: ${({ theme }) => theme.colors.white};
`;

export const SectionTitle = styled.h4`
    margin: 0 0 ${({ theme }) => theme.space[2]}px 0;
    font-size: ${({ theme }) => theme.fontSizes.sm};
    font-weight: ${({ theme }) => theme.fontWeights.bold};
    color: ${({ theme }) => theme.colors.slate9};
`;

export const OwnersList = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: ${({ theme }) => theme.space[1]}px;
`;

export const DocumentRow = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: ${({ theme }) => theme.space[2]}px;
`;

export const EmptyHint = styled.span`
    color: ${({ theme }) => theme.colors.slate7};
    font-size: ${({ theme }) => theme.fontSizes.sm};
`;
