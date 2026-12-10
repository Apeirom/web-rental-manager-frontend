import React from 'react';
import { Button, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { IOwner } from 'interfaces/owner';
import { EditActionIcon } from '../sharedStyles';

interface OwnerColumnsActions {
    onEdit: (record: IOwner) => void;
}

export const getOwnerColumns = ({
    onEdit
}: OwnerColumnsActions): ColumnsType<IOwner> => [
    {
        title: 'Nome',
        dataIndex: 'name',
        key: 'name',
        sorter: (a, b) => a.name.localeCompare(b.name)
    },
    {
        title: 'Documento (CPF/CNPJ)',
        dataIndex: 'document_number',
        key: 'document_number',
        render: (documentNumber: string | null) => documentNumber || '-'
    },
    {
        title: 'Ações',
        key: 'actions',
        align: 'right',
        render: (_, record) => (
            <Tooltip title="Editar Proprietário">
                <Button
                    type="text"
                    icon={<EditActionIcon />}
                    onClick={() => onEdit(record)}
                />
            </Tooltip>
        )
    }
];
