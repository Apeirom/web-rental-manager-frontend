import React from 'react';
import { useRouter } from 'next/router';
import { Tabs } from 'antd';
import { DashboardLayout } from 'components/DashboardLayout';
import { ContractTable } from 'components/Tables/ContractTable';
import { TenantTable } from 'components/Tables/TenantTable';
import { OwnerTable } from 'components/Tables/OwnerTable';
import { PropertyTable } from 'components/Tables/PropertyTable';
import { RealEstateTable } from 'components/Tables/RealEstateTable';
import { GuaranteeTable } from 'components/Tables/GuaranteeTable';
import { PaymentTable } from 'components/Tables/PaymentTable';
import { ExtractTable } from 'components/Tables/ExtractTable';

const VALID_CONTROL_TABS = [
    'contracts',
    'extracts',
    'payments',
    'tenants',
    'owners',
    'properties',
    'real_estates',
    'guarantees'
] as const;

const DEFAULT_CONTROL_TAB = 'contracts';

const ControlePage: React.FC = () => {
    const router = useRouter();
    const queryTab =
        typeof router.query.tab === 'string' ? router.query.tab : undefined;
    const activeTab =
        queryTab && (VALID_CONTROL_TABS as readonly string[]).includes(queryTab)
            ? queryTab
            : DEFAULT_CONTROL_TAB;

    const handleTabChange = (key: string) => {
        router.replace(
            { pathname: '/controle', query: { tab: key } },
            undefined,
            { shallow: true }
        );
    };

    return (
        <DashboardLayout>
            <div style={{ marginBottom: '24px' }}>
                <h1
                    style={{
                        fontSize: '24px',
                        fontWeight: 'bold',
                        color: '#212529',
                        marginBottom: '8px'
                    }}
                >
                    Painel de Controle
                </h1>
                <p style={{ color: '#868e96' }}>
                    Gerencie todas as entidades e contratos do sistema.
                </p>
            </div>

            <Tabs
                activeKey={activeTab}
                onChange={handleTabChange}
                type="card"
                items={[
                    {
                        label: 'Contratos',
                        key: 'contracts',
                        children: <ContractTable />
                    },
                    {
                        label: 'Extratos',
                        key: 'extracts',
                        children: <ExtractTable />
                    },
                    {
                        label: 'Pagamentos',
                        key: 'payments',
                        children: <PaymentTable />
                    },
                    {
                        label: 'Inquilinos',
                        key: 'tenants',
                        children: <TenantTable />
                    },
                    {
                        label: 'Proprietários',
                        key: 'owners',
                        children: <OwnerTable />
                    },
                    {
                        label: 'Imóveis',
                        key: 'properties',
                        children: <PropertyTable />
                    },
                    {
                        label: 'Imobiliárias',
                        key: 'real_estates',
                        children: <RealEstateTable />
                    },
                    {
                        label: 'Garantias',
                        key: 'guarantees',
                        children: <GuaranteeTable />
                    }
                ]}
            />
        </DashboardLayout>
    );
};

export default ControlePage;
