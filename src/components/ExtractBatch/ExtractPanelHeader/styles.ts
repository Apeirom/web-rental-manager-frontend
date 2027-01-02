import styled from 'styled-components';

export const HeaderContainer = styled.div`
    display: flex;
    justify-content: space-between;
    width: 100%;
    align-items: center;
`;

export const NetBadge = styled.span<{ $isPositive: boolean }>`
    font-weight: 600;
    color: ${({ $isPositive, theme }) =>
        $isPositive ? theme.colors.success : theme.colors.danger};
    background-color: ${({ $isPositive }) =>
        $isPositive ? '#ebfbee' : '#fff5f5'};
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 13px;
    border: 1px solid
        ${({ $isPositive }) => ($isPositive ? '#b2f2bb' : '#ffc9c9')};
`;
