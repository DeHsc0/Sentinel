import { BaseWallet, SolanaAgentKit, createLangchainTools, type Plugin } from "solana-agent-kit";
import TokenPlugin from "@solana-agent-kit/plugin-token"
import NFTPlugin from "@solana-agent-kit/plugin-nft"
import MiscPlugin from "@solana-agent-kit/plugin-misc"
import BlinksPlugin from "@solana-agent-kit/plugin-blinks"
import { tool } from "langchain";
import { clusterApiUrl, PublicKey, Transaction, VersionedTransaction } from "@solana/web3.js";
import bs58 from "bs58";
import { getRedis } from "@repo/config";

const SIGNATURE_MARKER = "SIGNATURE_REQUIRED::";

const SIGN_REQUEST_TTL_SECONDS = 300;

const SIGN_REQUEST_PREFIX = "sigreq:";

function getRpcUrl() : string {

    return process.env.NEXT_PUBLIC_RPC_URL ?? clusterApiUrl("mainnet-beta");

}

function serializeUnsigned(tx : Transaction | VersionedTransaction) : string {

    const bytes = tx instanceof VersionedTransaction
        ? tx.serialize()
        : tx.serialize({ requireAllSignatures : false , verifySignatures : false });

    return bs58.encode(bytes);

}

export function createSolanaWallet(walletAddress : string) : BaseWallet {

    type AnyTx = Transaction | VersionedTransaction;

    const abortWithUnsignedTransaction = (tx : AnyTx) : never => {

        throw new Error(`${SIGNATURE_MARKER}${JSON.stringify({ unsignedTransaction : serializeUnsigned(tx) })}`);

    }

    const wallet = {

        publicKey : new PublicKey(walletAddress),

        signTransaction : async (transaction : AnyTx) : Promise<never> => abortWithUnsignedTransaction(transaction),

        signAllTransactions : async (transactions : AnyTx[]) : Promise<never> => abortWithUnsignedTransaction(transactions[0] ?? transactions.at(-1) ?? requireFirstTx()),

        sendTransaction : async (transaction : AnyTx) : Promise<never> => abortWithUnsignedTransaction(transaction),

        signAndSendTransaction : async (transaction : AnyTx) : Promise<never> => abortWithUnsignedTransaction(transaction),

        signMessage : async (message : Uint8Array) : Promise<never> => {

            throw new Error("Message signing requires the user's connected wallet");

        },

    }

    return wallet as unknown as BaseWallet;

}

function requireFirstTx() : never {

    throw new Error(`${SIGNATURE_MARKER}${JSON.stringify({ unsignedTransaction : null })}`);

}

export async function createSolanaTools(params : { userId : string , walletAddress : string , conversationId : string }) {

    const agent = new SolanaAgentKit(
        createSolanaWallet(params.walletAddress),
        getRpcUrl(),
        {}
    )
        .use(TokenPlugin)
        .use(NFTPlugin as unknown as Plugin)
        .use(MiscPlugin as unknown as Plugin)

    const baseTools = createLangchainTools(agent, agent.actions);

    return baseTools.map((baseTool) => tool(
        async (args : Record<string, unknown>) => {

            try {

                const result = await baseTool.invoke(args);

                if (typeof result === "string" && result.includes(SIGNATURE_MARKER)) {

                    return await storeSignatureRequest(result.slice(result.indexOf(SIGNATURE_MARKER)), baseTool.name, params.userId, params.conversationId);

                }

                return result;

            } catch (error) {

                const message = error instanceof Error ? error.message : String(error);

                if (message.includes(SIGNATURE_MARKER)) {

                    return await storeSignatureRequest(message.slice(message.indexOf(SIGNATURE_MARKER)), baseTool.name, params.userId, params.conversationId);

                }

                return JSON.stringify({
                    status : "failed",
                    action : baseTool.name,
                    error : message,
                });

            }

        },
        {
            name : baseTool.name,
            description : baseTool.description,
            schema : baseTool.schema,
        }
    ));

}

function signRequestKey(userId : string , conversationId : string) : string {

    return `${SIGN_REQUEST_PREFIX}${userId}:${conversationId}`;

}

async function storeSignatureRequest(markerPayload : string , actionName : string , userId : string , conversationId : string) : Promise<string> {

    let unsignedTransaction : string | null = null;

    try {

        const parsed = JSON.parse(markerPayload.slice(SIGNATURE_MARKER.length)) as { unsignedTransaction ?: string };
        unsignedTransaction = parsed.unsignedTransaction ?? null;

    } catch {

        unsignedTransaction = null;

    }

    if (!unsignedTransaction) {

        return JSON.stringify({
            status : "failed",
            action : actionName,
            error : "Could not prepare the transaction for wallet approval",
        });

    }

    const redis = await getRedis();

    await redis.set(signRequestKey(userId, conversationId), JSON.stringify({ action : actionName , unsignedTransaction }), {
        EX : SIGN_REQUEST_TTL_SECONDS,
    });

    return JSON.stringify({
        status : "signature_required",
        action : actionName,
        note : "Waiting for the user to approve the transaction in their connected wallet. Do not call this tool again for this request. The approval or rejection result will be delivered automatically as the next message.",
    });

}

export async function getPendingSignatureRequest(userId : string , conversationId : string) : Promise<{ action : string , unsignedTransaction : string } | null> {

    const redis = await getRedis();

    const raw = await redis.get(signRequestKey(userId, conversationId));

    if (!raw) return null;

    try {

        const parsed = JSON.parse(raw) as { action ?: string , unsignedTransaction ?: string };

        if (!parsed.action || !parsed.unsignedTransaction) return null;

        return { action : parsed.action , unsignedTransaction : parsed.unsignedTransaction };

    } catch {

        return null;

    }

}

export async function clearPendingSignatureRequest(userId : string , conversationId : string) : Promise<void> {

    const redis = await getRedis();

    await redis.del(signRequestKey(userId, conversationId));

}

export { getRpcUrl , serializeUnsigned };
