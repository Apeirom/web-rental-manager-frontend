import { IPayment } from './payment';
import { IExtract, IExtractPayload } from './extract';

export interface IExtractBatch {
    key: string;
    total_net_transfer: number;
    file_path?: string;
    transfer_date?: string | null;
    status: 'linked' | 'unlinked';
    extracts: IExtract[];
    payment?: IPayment;
}

export interface IExtractBatchPayload {
    file_path?: string | null;
    transfer_date?: string | null;
    extracts: IExtractPayload[];
    confirm_duplicate?: boolean;
}
