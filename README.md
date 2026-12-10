Auth using MetaMask

* login:
  * Webapp: signMessage - message contains current UTC minute to avoid attacks with old signature
  * server receives: signed message
  * server returns: JWT
    * address
    * valid until
    * role (based on token ownership?) - optional
* refresh:
  * if valid JWT -> return new one with renewed validity
* logout:
  * discard JWT
* authenticate
  * is JWT valid?