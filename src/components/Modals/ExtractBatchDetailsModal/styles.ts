import styled from 'styled-components';

export const ModalSections = styled.div`
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.space[3]}px;
`;

export const BatchSummaryBanner = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: ${({ theme }) => theme.space[3]}px;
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

export const TotalValue = styled.span`
    font-size: ${({ theme }) => theme.fontSizes.xl};
    font-weight: ${({ theme }) => theme.fontWeights.bold};
    color: ${({ theme }) => theme.colors.success};
`;

export const ExtractCard = styled.div`
    border: 1px solid ${({ theme }) => theme.colors.slate3};
    border-radius: ${({ theme }) => theme.radii.md};
    padding: ${({ theme }) => theme.space[3]}px;
    background-color: ${({ theme }) => theme.colors.white};
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.space[2]}px;
`;

export const ExtractCardHeader = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: ${({ theme }) => theme.space[2]}px;
    padding-bottom: ${({ theme }) => theme.space[2]}px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.slate3};
`;

export const ExtractTitleGroup = styled.div`
    display: flex;
    flex-direction: column;
    gap: 2px;
`;

export const TenantTitle = styled.h4`
    margin: 0;
    font-size: ${({ theme }) => theme.fontSizes.md};
    font-weight: ${({ theme }) => theme.fontWeights.bold};
    color: ${({ theme }) => theme.colors.slate10};
`;

export const PropertySubtitle = styled.span`
    font-size: ${({ theme }) => theme.fontSizes.sm};
    color: ${({ theme }) => theme.colors.slate8};
`;

export const MetaInfo = styled.span`
    font-size: ${({ theme }) => theme.fontSizes.xs};
    color: ${({ theme }) => theme.colors.slate7};
`;

export const ExtractCardFooter = styled.div`
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: ${({ theme }) => theme.space[1]}px;
    padding-top: ${({ theme }) => theme.space[2]}px;
    border-top: 1px solid ${({ theme }) => theme.colors.slate2};
`;

export const NetTransferValue = styled.span`
    font-weight: ${({ theme }) => theme.fontWeights.bold};
    font-size: ${({ theme }) => theme.fontSizes.md};
    color: ${({ theme }) => theme.colors.success};
`;

export const ItemAmountText = styled.span<{ $isWithheld: boolean }>`
    font-weight: ${({ theme }) => theme.fontWeights.medium};
    color: ${({ theme, $isWithheld }) =>
        $isWithheld ? theme.colors.danger : theme.colors.slate9};
`;
