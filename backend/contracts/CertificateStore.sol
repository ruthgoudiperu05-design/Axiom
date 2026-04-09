// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract CertificateStore {
    struct Certificate {
        string hash;
        address issuedBy;
        uint256 timestamp;
        bool isValid;
    }

    mapping(string => Certificate) private certificates;
    
    event CertificateIssued(string indexed hash, address indexed issuedBy, uint256 timestamp);

    function issueCertificate(string memory _hash) public {
        require(!certificates[_hash].isValid, "Certificate already exists!");

        certificates[_hash] = Certificate({
            hash: _hash,
            issuedBy: msg.sender,
            timestamp: block.timestamp,
            isValid: true
        });

        emit CertificateIssued(_hash, msg.sender, block.timestamp);
    }

    function verifyCertificate(string memory _hash) public view returns (bool, address, uint256) {
        Certificate memory cert = certificates[_hash];
        return (cert.isValid, cert.issuedBy, cert.timestamp);
    }
}
