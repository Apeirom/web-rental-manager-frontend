import styled from 'styled-components';
import { Input, Select } from 'antd';
import {
    ApiOutlined,
    EditOutlined,
    EyeOutlined,
    FilePdfOutlined,
    FolderOpenOutlined
} from '@ant-design/icons';

export const TableContainer = styled.div`
    background-color: ${({ theme }) => theme.colors.white};
    border-radius: ${({ theme }) => theme.radii.md};
    padding: ${({ theme }) => theme.space[4]}px;
    box-shadow: ${({ theme }) => theme.shadows.sm};
`;

export const Toolbar = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: ${({ theme }) => theme.space[4]}px;
    flex-wrap: wrap;
    gap: ${({ theme }) => theme.space[3]}px;
`;

export const FiltersArea = styled.div`
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.space[3]}px;
    flex-wrap: wrap;
`;

export const SearchInput = styled(Input.Search)`
    width: 280px;
`;

export const FilterSelectControl = styled(Select)<{ $width?: number }>`
    width: ${({ $width }) => $width || 180}px;
`;

export const SwitchLabel = styled.span`
    font-size: ${({ theme }) => theme.fontSizes.sm};
    color: ${({ theme }) => theme.colors.slate8};
`;

export const InfoStack = styled.div`
    display: flex;
    flex-direction: column;
    gap: 2px;

    .primary-text {
        font-weight: 600;
        color: ${({ theme }) => theme.colors.slate10};
    }

    .secondary-text {
        font-size: ${({ theme }) => theme.fontSizes.xs};
        color: ${({ theme }) => theme.colors.slate7};
    }
`;

export const MutedText = styled.span`
    color: ${({ theme }) => theme.colors.slate7};
    font-size: 13px;
`;

export const ViewActionIcon = styled(EyeOutlined)`
    color: ${({ theme }) => theme.colors.slate8};
`;

export const EditActionIcon = styled(EditOutlined)`
    color: ${({ theme }) => theme.colors.blue6};
`;

export const ReconcileActionIcon = styled(ApiOutlined)<{
    $isReconciled: boolean;
}>`
    color: ${({ theme, $isReconciled }) =>
        $isReconciled ? theme.colors.blue6 : 'inherit'};
`;

export const PdfActionIcon = styled(FilePdfOutlined)`
    font-size: 18px;
    color: ${({ theme }) => theme.colors.danger};
`;

export const BatchFolderIcon = styled(FolderOpenOutlined)`
    margin-right: 6px;
    color: ${({ theme }) => theme.colors.blue6};
`;
