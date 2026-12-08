import styled from 'styled-components';
import { Button, InputNumber, Select } from 'antd';

export const ToggleButton = styled(Button)<{
    $isOpen: boolean;
    $hasActive: boolean;
}>`
    display: inline-flex;
    align-items: center;
    gap: ${({ theme }) => theme.space[1]}px;
    border-color: ${({ theme, $isOpen, $hasActive }) =>
        $isOpen || $hasActive ? theme.colors.blue6 : theme.colors.slate4};
    color: ${({ theme, $isOpen, $hasActive }) =>
        $isOpen || $hasActive ? theme.colors.blue6 : theme.colors.slate8};
    background-color: ${({ theme, $isOpen }) =>
        $isOpen ? theme.colors.blue1 : theme.colors.white};

    &:hover {
        border-color: ${({ theme }) => theme.colors.blue6} !important;
        color: ${({ theme }) => theme.colors.blue6} !important;
    }
`;

export const ChevronWrapper = styled.span<{ $isOpen: boolean }>`
    display: inline-flex;
    align-items: center;
    font-size: 11px;
    transition: transform ${({ theme }) => theme.transitions.fast};
    transform: ${({ $isOpen }) =>
        $isOpen ? 'rotate(180deg)' : 'rotate(0deg)'};
`;

export const ActiveBadge = styled.span`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 18px;
    height: 18px;
    padding: 0 5px;
    border-radius: 999px;
    background-color: ${({ theme }) => theme.colors.blue6};
    color: ${({ theme }) => theme.colors.white};
    font-size: 11px;
    font-weight: ${({ theme }) => theme.fontWeights.bold};
    line-height: 1;
`;

export const AccordionPanel = styled.div`
    background-color: ${({ theme }) => theme.colors.slate1};
    border: 1px solid ${({ theme }) => theme.colors.slate4};
    border-radius: ${({ theme }) => theme.radii.md};
    padding: ${({ theme }) => theme.space[3]}px;
    margin-bottom: ${({ theme }) => theme.space[4]}px;
`;

export const FieldsGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
    gap: ${({ theme }) => theme.space[2]}px;
`;

export const FieldWrapper = styled.div`
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.space[0]}px;
`;

export const FieldLabel = styled.label`
    font-size: ${({ theme }) => theme.fontSizes.xs};
    font-weight: ${({ theme }) => theme.fontWeights.medium};
    color: ${({ theme }) => theme.colors.slate8};
`;

export const FullWidthInputNumber = styled(InputNumber)`
    width: 100%;
`;

export const FullWidthSelect = styled(Select)`
    width: 100%;
`;

export const AccordionFooter = styled.div`
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: ${({ theme }) => theme.space[1]}px;
    margin-top: ${({ theme }) => theme.space[3]}px;
    padding-top: ${({ theme }) => theme.space[2]}px;
    border-top: 1px solid ${({ theme }) => theme.colors.slate3};
`;
