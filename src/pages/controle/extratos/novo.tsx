import { NextPage } from 'next';
import Head from 'next/head';
import ExtractBatchFormTemplate from 'template/ExtractBatchForm';

const NewExtractBatchPage: NextPage = () => {
    return (
        <>
            <Head>
                <title>Novo Lote de Extratos | Rental Manager</title>
            </Head>
            <ExtractBatchFormTemplate />
        </>
    );
};

export default NewExtractBatchPage;
