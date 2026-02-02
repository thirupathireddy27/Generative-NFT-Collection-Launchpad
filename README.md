# Generative NFT Collection Launchpad

A full-featured NFT launchpad including an ERC-721 smart contract with Merkle Tree allowlist, optimized gas usage, and a Next.js frontend DApp.

## Features

- **ERC-721 Smart Contract**:
  - Phased minting (Allowlist & Public).
  - Merkle Tree based allowlist optimization (gas efficient).
  - Reveal mechanism for metadata.
  - Withdraw functionality.
  - Pausable sale state.
  
- **Frontend DApp**:
  - Built with Next.js, RainbowKit, and Wagmi.
  - Responsive UI with Minting Interface.
  - Real-time supply and status tracking.
  - Automatic Merkle Proof generation for allowlisted users.

- **DevOps**:
  - Fully Dockerized environment (`docker-compose`).
  - Local Hardhat node for testing.

## Prerequisites

- Docker & Docker Compose
- Node.js (for local script execution without Docker)

## Setup & Running

1. **Clone the repository**:
   ```bash
   git clone <repo-url>
   cd "Generative NFT Collection Launchpad"
   ```

2. **Environment Configuration**:
   Copy `.env.example` to `.env` and fill in necessary values (optional for local dev, defaults are handled).
   ```bash
   cp .env.example .env
   ```

3. **Start the Application**:
   Run the entire stack with Docker Compose:
   ```bash
   docker-compose up --build
   ```

   This will start:
   - **Hardhat Node**: http://localhost:8545
   - **Frontend**: http://localhost:3000

4. **Deploy Contract**:
   To deploy the contract to the local node running in Docker:
   ```bash
   # From your local machine (if Node is installed)
   npx hardhat run scripts/deploy.js --network localhost
   
   # OR inside the container
   docker-compose exec hardhat-node npx hardhat run scripts/deploy.js --network localhost
   ```

   **Important**: Copy the deployed address and update `NEXT_PUBLIC_CONTRACT_ADDRESS` in your `.env` or `docker-compose.yml` (and restart frontend if needed).

5. **Interact**:
   - Open http://localhost:3000
   - Connect your wallet (use Hardhat local accounts imported to MetaMask).
   - Mint NFTs!

## Project Structure

- `contracts/`: Solidity smart contracts.
- `frontend/`: Next.js DApp source code.
- `scripts/`: Deployment and utility scripts (Merkle tree, IPFS).
- `test/`: Hardhat unit tests.
- `docker-compose.yml`: Container orchestration.

## Scripts

- `generate-merkle.js`: Generates Merkle Root from `allowlist.json`.
- `upload-ipfs.js`: Helper to upload assets to Pinata/IPFS.
- `deploy.js`: Deploys contract to network.

## Testing

Run unit tests locally:
```bash
npx hardhat test
```
