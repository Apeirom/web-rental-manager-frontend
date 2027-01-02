export const EXTRACT_ITEM_CATEGORIES = {
    rent: {
        description: 'Aluguel',
        kind: 'fixed',
        is_withheld_at_source: false,
        is_credit: true
    },
    agreement: {
        description: 'Taxa de Contrato/Intermediação',
        kind: 'dynamic',
        is_withheld_at_source: null,
        is_credit: null
    },
    iptu: {
        description: 'IPTU',
        kind: 'fixed',
        is_withheld_at_source: false,
        is_credit: false
    },
    water: {
        description: 'Água',
        kind: 'fixed',
        is_withheld_at_source: false,
        is_credit: false
    },
    maintenance: {
        description: 'Manutenção',
        kind: 'dynamic',
        is_withheld_at_source: null,
        is_credit: null
    },
    penalty: {
        description: 'Multa por Atraso',
        kind: 'fixed',
        is_withheld_at_source: false,
        is_credit: true
    },
    interest: {
        description: 'Juros por Atraso',
        kind: 'fixed',
        is_withheld_at_source: false,
        is_credit: true
    },
    bank_fee: {
        description: 'Taxa Bancária',
        kind: 'fixed',
        is_withheld_at_source: true,
        is_credit: false
    },
    administration_fee: {
        description: 'Taxa de Administração',
        kind: 'fixed',
        is_withheld_at_source: true,
        is_credit: false
    },
    partner_share: {
        description: 'Participação de Sócio',
        kind: 'dynamic',
        is_withheld_at_source: null,
        is_credit: null
    },
    condominium: {
        description: 'Condomínio',
        kind: 'dynamic',
        is_withheld_at_source: false,
        is_credit: false
    },
    others: {
        description: 'Outros',
        kind: 'dynamic',
        is_withheld_at_source: null,
        is_credit: null
    }
} as const;

export type ExtractItemCategory = keyof typeof EXTRACT_ITEM_CATEGORIES;

export const EXTRACT_ITEM_CATEGORY_OPTIONS = Object.entries(
    EXTRACT_ITEM_CATEGORIES
).map(([value, category]) => ({
    value: value as ExtractItemCategory,
    label: category.description
}));

export const EXTRACT_DYNAMIC_CATEGORY_OPTIONS =
    EXTRACT_ITEM_CATEGORY_OPTIONS.filter(
        ({ value }) => EXTRACT_ITEM_CATEGORIES[value].kind === 'dynamic'
    );

export const DUPLICATE_EXTRACT_ERROR_CODE = 'RM-0034';
export const EXTRACT_CONFIRMATION_COOLDOWN_SECONDS = 3;

export const TRANSFER_DATE_ISO_FORMAT = 'YYYY-MM-DD';
export const TRANSFER_DATE_DISPLAY_FORMAT = 'DD/MM/YYYY';

export const CONTROL_EXTRACTS_TAB_KEY = 'extracts';
export const CONTROL_EXTRACTS_ROUTE = '/controle?tab=extracts';
export const NEW_EXTRACT_BATCH_ROUTE = '/controle/extratos/novo';
export const EXTRACT_BATCH_EDIT_ROUTE_PREFIX = '/controle/extratos';

export const RECONCILIATION_MATCH_GROUPS = [
    {
        key: 'exact_match',
        title: 'Correspondência Exata',
        subtitle: 'Mesmo dia e mesmo valor',
        tagColor: 'success',
        tagLabel: 'Recomendado'
    },
    {
        key: 'same_date',
        title: 'Mesmo Dia • Valor Diferente',
        subtitle: 'Mesma data de repasse, valor divergente',
        tagColor: 'warning',
        tagLabel: 'Valor diferente'
    },
    {
        key: 'same_amount',
        title: 'Mesmo Valor • Outro Dia',
        subtitle: 'Mesmo valor líquido, data diferente',
        tagColor: 'processing',
        tagLabel: 'Outra data'
    }
] as const;
