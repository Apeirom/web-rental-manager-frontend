import React from 'react';
import { Button, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { ITenant } from 'interfaces/tenant';
import { EditActionIcon } from '../sharedStyles';

interface TenantColumnsActions {
    onEdit: (record: ITenant) => void;
}

export const getTenantColumns = ({
    onEdit
}: TenantColumnsActions): ColumnsType<ITenant> => [
    {
        title: 'Nome',
        dataIndex: 'name',
        key: 'name',
        sorter: (a, b) => a.name.localeCompare(b.name)
    },
    {
        title: 'Documento (CPF/CNPJ)',
        dataIndex: 'document_number',
        key: 'document_number'
    },
    {
        title: 'Ações',
        key: 'actions',
        align: 'right',
        render: (_, record) => (
            <Tooltip title="Editar Inquilino">
                <Button
                    type="text"
                    icon={<EditActionIcon />}
                    onClick={() => onEdit(record)}
                />
            </Tooltip>
        )
    }
];
