import { NextPage } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import ExtractBatchFormTemplate from 'template/ExtractBatchForm';

const EditExtractBatchPage: NextPage = () => {
    const router = useRouter();
    const batchKey =
        typeof router.query.key === 'string' ? router.query.key : undefined;

    if (!router.isReady || !batchKey) {
        return null;
    }

    return (
        <>
            <Head>
                <title>Editar Lote de Extratos | Rental Manager</title>
            </Head>
            <ExtractBatchFormTemplate batchKey={batchKey} />
        </>
    );
};

export default EditExtractBatchPage;
