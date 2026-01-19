/******************************************************************************
 * CitizenFix Frontend - App Entry Point
 * 
 * Next.js custom App with global providers and styles
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import type { AppProps } from 'next/app';
import Head from 'next/head';
import { AnimatePresence } from 'framer-motion';
import '@/styles/globals.css';

import { Toaster } from 'react-hot-toast';

import { SWRConfig } from 'swr';

export default function App({ Component, pageProps, router }: AppProps) {
    return (
        <SWRConfig value={{
            revalidateOnFocus: false,
            shouldRetryOnError: false,
            onError: (error) => {
                if (error.status !== 401) {
                    // console.error('SWR Error:', error);
                }
            }
        }}>
            <Head>
                {/* Primary Meta Tags */}
                <title>CitizenFix - Báo cáo sự cố hạ tầng đô thị</title>
                <meta name="title" content="CitizenFix - Báo cáo sự cố hạ tầng đô thị" />
                <meta
                    name="description"
                    content="Nền tảng civic-tech để người dân, cộng đồng và chính quyền phối hợp khắc phục hạ tầng đô thị. Báo cáo đường hỏng, đèn hư, ngập nước và nhiều vấn đề khác."
                />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <meta name="theme-color" content="#0ea5e9" />

                {/* Favicon */}
                <link rel="icon" href="/favicon.ico" />
                <link rel="apple-touch-icon" href="/apple-touch-icon.png" />

                {/* Open Graph / Facebook */}
                <meta property="og:type" content="website" />
                <meta property="og:url" content="https://citizenfix.vn/" />
                <meta property="og:title" content="CitizenFix - Báo cáo sự cố hạ tầng đô thị" />
                <meta
                    property="og:description"
                    content="Nền tảng civic-tech để người dân, cộng đồng và chính quyền phối hợp khắc phục hạ tầng đô thị."
                />
                <meta property="og:image" content="/og-image.png" />

                {/* Twitter */}
                <meta property="twitter:card" content="summary_large_image" />
                <meta property="twitter:url" content="https://citizenfix.vn/" />
                <meta property="twitter:title" content="CitizenFix - Báo cáo sự cố hạ tầng đô thị" />
                <meta
                    property="twitter:description"
                    content="Nền tảng civic-tech để người dân, cộng đồng và chính quyền phối hợp khắc phục hạ tầng đô thị."
                />
                <meta property="twitter:image" content="/og-image.png" />
            </Head>

            <AnimatePresence mode="wait" initial={false}>
                <Component {...pageProps} key={router.asPath} />
            </AnimatePresence>
            <Toaster position="top-right" />
        </SWRConfig>
    );
}
