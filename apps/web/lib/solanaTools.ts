import { SolanaAgentKit , createLangchainTools , BaseWallet } from "solana-agent-kit"
import {
        Connection, PublicKey, SendOptions,
        Transaction, TransactionSignature, VersionedTransaction,
    } from "@solana/web3.js";
import { requestUserSignature } from "./signBridge";

    export class BrowserSignerWallet implements BaseWallet {

        constructor(
            readonly publicKey: PublicKey,
            private connection: Connection,
        ) {}

        async signTransaction<T extends Transaction | VersionedTransaction>(tx: T): Promise<T> {
            const serialized = Buffer.from(tx.serialize()).toString("base64");
            const signedB64 = await requestUserSignature(this.publicKey.toBase58(), serialized);

            const bytes = Uint8Array.from(atob(signedB64), (c) => c.charCodeAt(0));

            if (tx instanceof VersionedTransaction) {
                return VersionedTransaction.deserialize(bytes) as T;
            }
            return Transaction.from(bytes) as T;
        }

        async signAllTransactions<T extends Transaction | VersionedTransaction>(txs: T[]): Promise<T[]> {
            const out: T[] = [];
            for (const tx of txs) out.push(await this.signTransaction(tx));
            return out;
        }

        async signAndSendTransaction<T extends Transaction | VersionedTransaction>(
            tx: T,
            options?: SendOptions,
        ): Promise<{ signature: TransactionSignature }> {
            const signed = await this.signTransaction(tx);
            const signature = await this.connection.sendTransaction(signed as VersionedTransaction, {
                skipPreflight: false,
                maxRetries: 3,
                ...options,
            });
            return { signature };
        }

        async signMessage(message: Uint8Array): Promise<Uint8Array> {
            const b64 = btoa(String.fromCharCode(...message));
            const signedB64 = await requestUserSignature(this.publicKey.toBase58(), b64);
            return Uint8Array.from(atob(signedB64), (c) => c.charCodeAt(0));
        }
    }