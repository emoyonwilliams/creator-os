/**
 * Web3 Base Sepolia On-Chain Transaction Verification Utilities
 */

const BASE_SEPOLIA_USDC_CONTRACT = "0x036cbd53842c5426634e7929541ec2318f3dcf7e".toLowerCase();

function padAddressTo32Bytes(address: string): string {
  const clean = address.toLowerCase().replace(/^0x/, "");
  return "0x" + clean.padStart(64, "0");
}

export async function verifyTransactionOnBase(
  txHash: string,
  expectedAmountUsdc: number
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!txHash || !txHash.startsWith("0x") || txHash.length !== 66) {
      return { success: false, error: "Invalid transaction hash format. Must be a 66-character hex string starting with 0x." };
    }

    const rpcUrl = "https://sepolia.base.org";
    
    // Step 1: Query the transaction receipt to check status
    const resReceipt = await fetch(rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "eth_getTransactionReceipt",
        params: [txHash],
      }),
    });

    if (!resReceipt.ok) {
      return { success: false, error: "Base Sepolia RPC node is currently unreachable. Please try again." };
    }

    const receiptData = await resReceipt.json();
    const receipt = receiptData.result;

    if (!receipt) {
      return { success: false, error: "Transaction not found on Base Sepolia yet. It may still be in the mempool. Please wait a few seconds." };
    }

    // Check transaction status (0x1 = Success, 0x0 = Reverted)
    if (receipt.status !== "0x1" && receipt.status !== "1") {
      return { success: false, error: "Transaction was reverted on-chain. Please verify execution parameters." };
    }

    // Verify the transaction was sent to the official Base Sepolia USDC contract
    const toContract = receipt.to?.toLowerCase();
    if (toContract !== BASE_SEPOLIA_USDC_CONTRACT) {
      return { success: false, error: `Transaction recipient contract (${toContract}) is not the official Base Sepolia USDC contract (${BASE_SEPOLIA_USDC_CONTRACT}).` };
    }

    // Step 2: Get creator and controller addresses from env or fallbacks
    const creatorAddress = (process.env.NEXT_PUBLIC_CREATOR_ADDRESS || "0x9E1b3f742d35Cc6634C0532925a3b844Bc454f92Ae").toLowerCase();
    const controllerAddress = (process.env.NEXT_PUBLIC_CONTROLLER_ADDRESS || "0x81F25Cc6634C0532925a3b844Bc454e4438fe31C").toLowerCase();

    const paddedCreator = padAddressTo32Bytes(creatorAddress);
    const paddedController = padAddressTo32Bytes(controllerAddress);

    // Step 3: Iterate over receipt logs to locate the Transfer event matching recipient & amount
    const transferEventSignature = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
    const expectedValue = BigInt(Math.round(expectedAmountUsdc * 1_000_000)); // USDC has 6 decimals

    const logs = receipt.logs || [];
    let validTransferFound = false;

    for (const log of logs) {
      const topics = log.topics || [];
      if (
        topics.length >= 3 &&
        topics[0]?.toLowerCase() === transferEventSignature &&
        log.address?.toLowerCase() === BASE_SEPOLIA_USDC_CONTRACT
      ) {
        const recipientTopic = topics[2]?.toLowerCase();
        if (recipientTopic === paddedCreator || recipientTopic === paddedController) {
          const logValue = BigInt(log.data);
          if (logValue === expectedValue) {
            validTransferFound = true;
            break;
          }
        }
      }
    }

    if (!validTransferFound) {
      return {
        success: false,
        error: `Could not verify a valid USDC Transfer event to Creator (${creatorAddress}) or Controller (${controllerAddress}) for the amount of ${expectedAmountUsdc} USDC.`
      };
    }

    return { success: true };
  } catch (err: any) {
    console.error("Web3 Verification Error:", err);
    return { success: false, error: err.message || "An unexpected error occurred while verifying the transaction." };
  }
}
