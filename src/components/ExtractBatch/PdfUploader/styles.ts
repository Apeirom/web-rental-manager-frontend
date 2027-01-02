import styled from 'styled-components';
import { FilePdfOutlined } from '@ant-design/icons';

export const PreviewFrame = styled.iframe`
    width: 100%;
    height: 100%;
    border: none;
    display: block;
`;

export const FloatingUploadButton = styled.div`
    position: absolute;
    bottom: 16px;
    right: 16px;
    z-index: 5;
`;

export const DraggerWrapper = styled.div`
    width: 100%;
    height: 100%;

    .ant-upload-drag {
        height: 100% !important;
        display: flex;
        align-items: center;
        justify-content: center;
        background: transparent !important;
        border: none !important;
    }
`;

export const StyledPdfIcon = styled(FilePdfOutlined)`
    font-size: 48px;
    color: ${({ theme }) => theme.colors.blue6};
`;
