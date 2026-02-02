// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/common/ERC2981.sol";
import "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

contract MyNFT is ERC721, Ownable, ERC2981 {
    using Strings for uint256;

    uint256 public constant MAX_SUPPLY = 10000;
    uint256 public mintPrice = 0.01 ether;
    uint256 public totalSupply;
    
    string public baseURI;
    string public revealedURI;
    bool public isRevealed;
    
    bytes32 public merkleRoot;
    
    enum SaleState { Paused, Allowlist, Public }
    SaleState public saleState;
    
    mapping(address => uint256) public mintedPerWallet;
    uint256 public constant MAX_PER_WALLET = 5;

    constructor(string memory _name, string memory _symbol, string memory _initBaseURI) 
        ERC721(_name, _symbol) 
        Ownable(msg.sender)
    {
        baseURI = _initBaseURI;
        saleState = SaleState.Paused;
        // Set default royalty to owner (5%)
        _setDefaultRoyalty(msg.sender, 500);
    }

    function allowlistMint(bytes32[] calldata merkleProof, uint256 quantity) external payable {
        require(saleState == SaleState.Allowlist, "Allowlist sale is not active");
        require(totalSupply + quantity <= MAX_SUPPLY, "Max supply exceeded");
        require(mintedPerWallet[msg.sender] + quantity <= MAX_PER_WALLET, "Wallet limit exceeded");
        require(msg.value >= mintPrice * quantity, "Insufficient funds");
        
        bytes32 leaf = keccak256(abi.encodePacked(msg.sender));
        require(MerkleProof.verify(merkleProof, merkleRoot, leaf), "Invalid Merkle proof");

        _mintLoop(msg.sender, quantity);
    }

    function publicMint(uint256 quantity) external payable {
        require(saleState == SaleState.Public, "Public sale is not active");
        require(totalSupply + quantity <= MAX_SUPPLY, "Max supply exceeded");
        require(mintedPerWallet[msg.sender] + quantity <= MAX_PER_WALLET, "Wallet limit exceeded");
        require(msg.value >= mintPrice * quantity, "Insufficient funds");

        _mintLoop(msg.sender, quantity);
    }

    function _mintLoop(address to, uint256 quantity) internal {
        for (uint256 i = 0; i < quantity; i++) {
            totalSupply++;
            mintedPerWallet[to]++;
            _safeMint(to, totalSupply);
        }
    }

    // Configuration
    function setPrice(uint256 _price) external onlyOwner {
        mintPrice = _price;
    }

    function setBaseURI(string calldata _baseURI) external onlyOwner {
        baseURI = _baseURI;
    }

    function setRevealedURI(string calldata _revealedURI) external onlyOwner {
        revealedURI = _revealedURI;
    }

    function setMerkleRoot(bytes32 _merkleRoot) external onlyOwner {
        merkleRoot = _merkleRoot;
    }

    function setSaleState(SaleState _saleState) external onlyOwner {
        saleState = _saleState;
    }
    
    function pause() external onlyOwner {
        saleState = SaleState.Paused;
    }

    function unpause(SaleState _saleState) external onlyOwner {
        saleState = _saleState;
    }

    function reveal() external onlyOwner {
        isRevealed = true;
    }

    function withdraw() external onlyOwner {
        (bool success, ) = payable(owner()).call{value: address(this).balance}("");
        require(success, "Withdraw failed");
    }

    // Overrides
    function tokenURI(uint256 tokenId) public view virtual override returns (string memory) {
        _requireOwned(tokenId);

        if (!isRevealed) {
            return string(abi.encodePacked(baseURI, tokenId.toString(), ".json"));
        }
        return string(abi.encodePacked(revealedURI, tokenId.toString(), ".json"));
    }

    function supportsInterface(bytes4 interfaceId) public view virtual override(ERC721, ERC2981) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
