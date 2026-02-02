const { MerkleTree } = require('merkletreejs');
const keccak256 = require('keccak256');
const fs = require('fs');
const path = require('path');

async function main() {
    const allowlistPath = path.join(__dirname, '../allowlist.json');

    if (!fs.existsSync(allowlistPath)) {
        console.error("allowlist.json not found!");
        process.exit(1);
    }

    const allowlist = JSON.parse(fs.readFileSync(allowlistPath));

    // Hash addresses
    const leafNodes = allowlist.map(addr => keccak256(addr));

    // Create Merkle Tree
    const merkleTree = new MerkleTree(leafNodes, keccak256, { sortPairs: true });

    // Get Root
    const root = merkleTree.getHexRoot();

    console.log("Merkle Root:", root);

    // Optional: Log proof for first address for testing
    // const claimingAddress = leafNodes[0];
    // const hexProof = merkleTree.getHexProof(claimingAddress);
    // console.log("Proof for first address:", hexProof);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
