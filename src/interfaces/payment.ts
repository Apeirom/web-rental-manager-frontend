export interface IPayment {
    key: string;
    payment_date: string;
    amount: number;
    status: 'linked' | 'unlinked';
    extract_batch_key?: string | null;
}

export interface IPaymentCreatePayload {
    payment_date: string;
    amount: number;
    confirm_duplicate?: boolean;
}

export interface IPaymentUpdatePayload {
    payment_date: string;
    amount: number;
    extract_batch_key?: string | null;
}

export type ReconciliationMatchType =
    | 'exact_match'
    | 'same_date'
    | 'same_amount'
    | 'linked';

export interface IReconciliationCandidate extends IPayment {
    match_type: ReconciliationMatchType;
}

export interface IPaymentReconciliation {
    status: 'pending' | 'success' | 'alreadyLinked';
    message: string;
    candidates?: IReconciliationCandidate[] | null;
}

export interface GetPaymentsParams {
    skip?: number;
    limit?: number;
    amount?: number;
    min_amount?: number;
    max_amount?: number;
    start_date?: string;
    end_date?: string;
    is_linked?: boolean;
    tenant_name?: string;
    owner_name?: string;
    real_estate_name?: string;
    property_name?: string;
    property_address?: string;
}
