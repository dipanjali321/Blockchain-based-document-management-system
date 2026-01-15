// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract RoleManager {
    address public owner;
    
    mapping(address => string) public roles;
    mapping(string => bool) public validRoles;
    
    event RoleAssigned(
        address indexed user,
        string indexed role,
        uint256 timestamp
    );
    
    event RoleRevoked(
        address indexed user,
        string indexed role,
        uint256 timestamp
    );
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized: Only owner can call this function");
        _;
    }
    
    constructor() {
        owner = msg.sender;
        
        // Initialize valid roles
        validRoles["student"] = true;
        validRoles["verifier"] = true;
        validRoles["admin"] = true;
    }
    
    function assignRole(address _user, string memory _role) public onlyOwner returns (bool) {
        require(validRoles[_role], "Invalid role");
        require(_user != address(0), "User address cannot be zero");
        
        roles[_user] = _role;
        
        emit RoleAssigned(_user, _role, block.timestamp);
        return true;
    }
    
    function revokeRole(address _user) public onlyOwner returns (bool) {
        require(roles[_user] != "", "User has no role to revoke");
        
        string memory oldRole = roles[_user];
        delete roles[_user];
        
        emit RoleRevoked(_user, oldRole, block.timestamp);
        return true;
    }
    
    function getUserRole(address _user) public view returns (string memory) {
        return roles[_user];
    }
    
    function hasRole(address _user, string memory _role) public view returns (bool) {
        return keccak256(bytes(abi.encodePacked(_role))) == keccak256(bytes(abi.encodePacked(roles[_user])));
    }
    
    function isVerifier(address _user) public view returns (bool) {
        return hasRole(_user, "verifier");
    }
    
    function isAdmin(address _user) public view returns (bool) {
        return hasRole(_user, "admin");
    }
    
    function isStudent(address _user) public view returns (bool) {
        return hasRole(_user, "student");
    }
    
    // Owner functions
    function transferOwnership(address newOwner) public onlyOwner {
        owner = newOwner;
    }
    
    function addValidRole(string memory _role) public onlyOwner {
        validRoles[_role] = true;
    }
    
    function removeValidRole(string memory _role) public onlyOwner {
        validRoles[_role] = false;
    }
}
