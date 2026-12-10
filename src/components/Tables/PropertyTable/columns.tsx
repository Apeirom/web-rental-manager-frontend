import React from 'react';
import { Button, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { IProperty } from 'interfaces/property';
import { EditActionIcon } from '../sharedStyles';

interface PropertyColumnsActions {
    onEdit: (record: IProperty) => void;
}

export const getPropertyColumns = ({
    onEdit
}: PropertyColumnsActions): ColumnsType<IProperty> => [
    {
        title: 'Identificação',
        dataIndex: 'property_name',
        key: 'property_name',
        sorter: (a, b) => a.property_name.localeCompare(b.property_name)
    },
    {
        title: 'Proprietários',
        key: 'equity_participations',
        render: (_, record) => {
            if (!record.equity_participations.length) {
                return <Tag color="warning">Sem participação cadastrada</Tag>;
            }
            return record.equity_participations
                .map(
                    ({ owner, participation_percentage }) =>
                        `${owner.name} (${participation_percentage}%)`
                )
                .join(', ');
        }
    },
    {
        title: 'Endereço',
        dataIndex: 'address',
        key: 'address'
    },
    {
        title: 'Quartos',
        dataIndex: 'room_count',
        key: 'room_count',
        align: 'center'
    },
    {
        title: 'Ações',
        key: 'actions',
        align: 'right',
        render: (_, record) => (
            <Tooltip title="Editar Imóvel">
                <Button
                    type="text"
                    icon={<EditActionIcon />}
                    onClick={() => onEdit(record)}
                />
            </Tooltip>
        )
    }
];
