// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract DocumentRegistry {
    address public owner;
    
    struct Document {
        string hash;
        address owner;
        uint256 timestamp;
        bool exists;
    }
    
    mapping(string => Document) public documents;
    mapping(address => string[]) public userDocuments;
    
    event DocumentStored(
        string indexed hash,
        address indexed owner,
        uint256 timestamp
    );
    
    event DocumentVerified(
        string indexed hash,
        address indexed verifier,
        uint256 timestamp,
        bool authentic
    );
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized: Only owner can call this function");
        _;
    }
    
    constructor() {
        owner = msg.sender;
    }
    
    function storeDocumentHash(string memory _hash, address _owner) public returns (bool) {
        require(bytes(_hash).length > 0, "Hash cannot be empty");
        require(_owner != address(0), "Owner address cannot be zero");
        
        documents[_hash] = Document({
            hash: _hash,
            owner: _owner,
            timestamp: block.timestamp,
            exists: true
        });
        
        userDocuments[_owner].push(_hash);
        
        emit DocumentStored(_hash, _owner, block.timestamp);
        return true;
    }
    
    function verifyDocument(string memory _hash) public view returns (address, uint256, bool) {
        Document memory doc = documents[_hash];
        return (doc.owner, doc.timestamp, doc.exists);
    }
    
    function getDocumentOwner(string memory _hash) public view returns (address) {
        return documents[_hash].owner;
    }
    
    function getUserDocuments(address _user) public view returns (string[] memory) {
        return userDocuments[_user];
    }
    
    function documentExists(string memory _hash) public view returns (bool) {
        return documents[_hash].exists;
    }
    
    function getDocumentCount() public view returns (uint256) {
        return userDocuments[msg.sender].length;
    }
    
    // Owner functions
    function transferOwnership(address newOwner) public onlyOwner {
        owner = newOwner;
    }
    
    function emergencyDeleteDocument(string memory _hash) public onlyOwner {
        delete documents[_hash];
    }
}
