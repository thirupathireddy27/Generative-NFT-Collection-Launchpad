const { expect } = require("chai");
const { ethers } = require("hardhat");
const { MerkleTree } = require('merkletreejs');
const keccak256 = require('keccak256');

describe("MyNFT", function () {
    let MyNFT;
    let myNFT;
    let owner;
    let addr1;
    let addr2;
    let addrs;
    let merkleTree;
    let root;

    beforeEach(async function () {
        [owner, addr1, addr2, ...addrs] = await ethers.getSigners();

        // Setup Merkle Tree
        const allowlist = [owner.address, addr1.address];
        const leaves = allowlist.map(addr => keccak256(addr));
        merkleTree = new MerkleTree(leaves, keccak256, { sortPairs: true });
        root = merkleTree.getHexRoot();

        MyNFT = await ethers.getContractFactory("MyNFT");
        myNFT = await MyNFT.deploy("GenerativeNFT", "GNFT", "ipfs://Unrevealed/");
    });

    describe("Deployment", function () {
        it("Should set the right owner", async function () {
            expect(await myNFT.owner()).to.equal(owner.address);
        });

        it("Should expect initial state to be Paused", async function () {
            expect(await myNFT.saleState()).to.equal(0); // 0 = Paused
        });
    });

    describe("Allowlist Minting", function () {
        it("Should allow minting for allowlisted users", async function () {
            await myNFT.setMerkleRoot(root);
            await myNFT.setSaleState(1); // Allowlist

            const leaf = keccak256(addr1.address);
            const proof = merkleTree.getHexProof(leaf);

            await myNFT.connect(addr1).allowlistMint(proof, 1, { value: ethers.parseEther("0.01") });
            expect(await myNFT.balanceOf(addr1.address)).to.equal(1);
        });

        it("Should fail for non-allowlisted users", async function () {
            await myNFT.setMerkleRoot(root);
            await myNFT.setSaleState(1);

            const leaf = keccak256(addr2.address);
            const proof = merkleTree.getHexProof(leaf); // Invalid proof for addr2 (or empty)

            await expect(
                myNFT.connect(addr2).allowlistMint(proof, 1, { value: ethers.parseEther("0.01") })
            ).to.be.revertedWith("Invalid Merkle proof");
        });
    });

    describe("Public Minting", function () {
        it("Should allow public minting when active", async function () {
            await myNFT.setSaleState(2); // Public
            await myNFT.connect(addr2).publicMint(1, { value: ethers.parseEther("0.01") });
            expect(await myNFT.balanceOf(addr2.address)).to.equal(1);
        });

        it("Should fail if sale is paused", async function () {
            await expect(
                myNFT.connect(addr2).publicMint(1, { value: ethers.parseEther("0.01") })
            ).to.be.revertedWith("Public sale is not active");
        });
    });

    describe("Reveal", function () {
        it("Should return baseURI when not revealed", async function () {
            await myNFT.setSaleState(2);
            await myNFT.connect(addr1).publicMint(1, { value: ethers.parseEther("0.01") });

            // Assuming token 1
            expect(await myNFT.tokenURI(1)).to.equal("ipfs://Unrevealed/1.json");
        });

        it("Should return revealedURI when revealed", async function () {
            await myNFT.setSaleState(2);
            await myNFT.setRevealedURI("ipfs://Revealed/");
            await myNFT.connect(addr1).publicMint(1, { value: ethers.parseEther("0.01") });

            await myNFT.reveal();
            expect(await myNFT.tokenURI(1)).to.equal("ipfs://Revealed/1.json");
        });
    });
});
