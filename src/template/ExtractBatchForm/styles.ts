import styled from 'styled-components';
import { Button, Collapse, DatePicker } from 'antd';

export const PageWrapper = styled.div`
    display: flex;
    flex-direction: column;
    height: calc(100vh - 64px);
    min-height: 540px;
`;

export const PageHeader = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    padding-bottom: 16px;
    margin-bottom: 16px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.slate4};
    flex-shrink: 0;
`;

export const HeaderLeft = styled.div`
    display: flex;
    align-items: center;
    gap: 16px;
`;

export const TitleGroup = styled.div`
    display: flex;
    flex-direction: column;
    gap: 2px;
`;

export const PageTitle = styled.h1`
    margin: 0;
    font-size: 22px;
    font-weight: 700;
    color: ${({ theme }) => theme.colors.slate10};
    line-height: 1.2;
`;

export const PageSubtitle = styled.p`
    margin: 0;
    font-size: 13px;
    color: ${({ theme }) => theme.colors.slate7};
`;

export const HeaderActions = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
`;

export const SplitLayout = styled.div`
    display: flex;
    gap: 24px;
    flex: 1;
    min-height: 0;
`;

export const LeftPane = styled.div`
    flex: 1;
    height: 100%;
    background-color: ${({ theme }) => theme.colors.slate2};
    border-radius: ${({ theme }) => theme.radii.md};
    border: 1px dashed ${({ theme }) => theme.colors.slate5};
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    position: relative;
`;

export const RightPane = styled.div`
    flex: 1.15;
    height: 100%;
    overflow-y: auto;
    padding-right: 8px;

    &::-webkit-scrollbar {
        width: 6px;
    }
    &::-webkit-scrollbar-thumb {
        background-color: ${({ theme }) => theme.colors.slate5};
        border-radius: ${({ theme }) => theme.radii.sm};
    }
`;

export const BatchMetaCard = styled.div`
    background-color: ${({ theme }) => theme.colors.white};
    border: 1px solid ${({ theme }) => theme.colors.slate4};
    border-radius: ${({ theme }) => theme.radii.md};
    padding: 12px 16px 4px;
    margin-bottom: 16px;

    .ant-form-item {
        margin-bottom: 12px;
    }
`;

export const FullWidthDatePicker = styled(DatePicker)`
    width: 100%;
`;

export const StyledCollapse = styled(Collapse)`
    background-color: transparent;
    border: none;

    .ant-collapse-item {
        background-color: ${({ theme }) => theme.colors.white};
        border: 1px solid ${({ theme }) => theme.colors.slate4};
        border-radius: 8px !important;
        margin-bottom: 12px;
        overflow: hidden;
    }

    .ant-collapse-header {
        align-items: center !important;
        font-weight: 600;
    }
`;

export const AddExtractButton = styled(Button)`
    margin-top: 16px;
    margin-bottom: 24px;
`;

export const CenterStateContainer = styled.div`
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    background-color: ${({ theme }) => theme.colors.white};
    border: 1px solid ${({ theme }) => theme.colors.slate4};
    border-radius: ${({ theme }) => theme.radii.md};
    padding: 32px;
`;
