import React from 'react';
import { Button, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { IRealEstate } from 'interfaces/real_estate';
import { fromApiPercentage } from 'utils/formatters';
import { EditActionIcon } from '../sharedStyles';

interface RealEstateColumnsActions {
    onEdit: (record: IRealEstate) => void;
}

export const getRealEstateColumns = ({
    onEdit
}: RealEstateColumnsActions): ColumnsType<IRealEstate> => [
    {
        title: 'Nome',
        dataIndex: 'name',
        key: 'name',
        sorter: (a, b) => a.name.localeCompare(b.name)
    },
    {
        title: 'CNPJ',
        dataIndex: 'cnpj',
        key: 'cnpj'
    },
    {
        title: 'Endereço',
        dataIndex: 'address',
        key: 'address',
        render: (address?: string) => address || '-'
    },
    {
        title: 'Taxa adm(%)',
        dataIndex: 'commission',
        key: 'commission',
        render: (val: number) => `${fromApiPercentage(val)}%`
    },
    {
        title: 'Telefone',
        dataIndex: 'phone',
        key: 'phone'
    },
    {
        title: 'Ações',
        key: 'actions',
        align: 'right',
        render: (_, record) => (
            <Tooltip title="Editar">
                <Button
                    type="text"
                    icon={<EditActionIcon />}
                    onClick={() => onEdit(record)}
                />
            </Tooltip>
        )
    }
];
