import styled from 'styled-components';
import {
    BatchFolderIcon,
    EditActionIcon,
    FiltersArea,
    FilterSelectControl,
    InfoStack,
    PdfActionIcon,
    ReconcileActionIcon,
    SearchInput,
    SwitchLabel,
    TableContainer,
    Toolbar,
    ViewActionIcon
} from '../sharedStyles';

export {
    BatchFolderIcon,
    EditActionIcon,
    FiltersArea,
    FilterSelectControl,
    InfoStack,
    PdfActionIcon,
    ReconcileActionIcon,
    SearchInput,
    SwitchLabel,
    TableContainer,
    Toolbar,
    ViewActionIcon
};

export const MoneyText = styled.span<{ $variant?: 'positive' | 'neutral' }>`
    font-weight: ${({ $variant }) => ($variant === 'positive' ? '700' : '500')};
    color: ${({ theme, $variant }) =>
        $variant === 'positive' ? theme.colors.success : theme.colors.slate8};
`;

export const ExpandedTableWrapper = styled.div`
    padding: ${({ theme }) => theme.space[3]}px;
    background-color: ${({ theme }) => theme.colors.slate1};
    border-radius: ${({ theme }) => theme.radii.md};
    margin: 8px 16px 16px 48px;
    border: 1px solid ${({ theme }) => theme.colors.slate4};

    .ant-table-wrapper {
        border-radius: ${({ theme }) => theme.radii.md};
        overflow: hidden;
    }
`;
