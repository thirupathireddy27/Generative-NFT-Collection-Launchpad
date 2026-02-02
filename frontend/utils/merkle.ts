import { MerkleTree } from 'merkletreejs';
import keccak256 from 'keccak256';

// In a real app, you might fetch the allowlist from an API or file
// For this demo, we'll import it or pass it in. 
// Since Next.js client side might not have fs access, we expect the full list or proofs to be available.

export function generateProof(address: string, allAddresses: string[]): string[] {
    const leaves = allAddresses.map((addr) => keccak256(addr));
    const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });

    const leaf = keccak256(address);
    const proof = tree.getHexProof(leaf);
    return proof;
}

export function getMerkleRoot(allAddresses: string[]): string {
    const leaves = allAddresses.map((addr) => keccak256(addr));
    const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });
    return tree.getHexRoot();
}
