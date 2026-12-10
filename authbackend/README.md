❯ wallet.address
"0x1E0cebD6e6F06cFCD4c370C7BAF2990CD5C9Be09"
❯ const message = "Login - 01a26052-9e55-74e8-b219-304ffed3e0d4"
"Login - 01a26052-9e55-74e8-b219-304ffed3e0d4"
❯ await wallet.signMessage(message)
"0x0c6ca52eeec89e0c558252605a9247136cbbc15906d9512f64f9ba7359db0b6d6ed4faccca4a956bc031bd3f5826ffee0acc578483c7d4ea59572ac89e1da2cb1c"
❯ import { sign, verify } from "jsonwebtoken";
[Function]
❯ sign({ address: "0x1E0cebD6e6F06cFCD4c370C7BAF2990CD5C9Be09", validUntil: Date.now() + 86_400_000 }, "JWT_SECRET_KEY", { algorithm: 'HS512' })
"eyJhbGciOiJIUzUxMiIsInR5cCI6IkpXVCJ9.eyJhZGRyZXNzIjoiMHgxRTBjZWJENmU2RjA2Y0ZDRDRjMzcwQzdCQUYyOTkwQ0Q1QzlCZTA5IiwidmFsaWRVbnRpbCI6MTc5Njk5OTcyNzg4NywiaWF0IjoxNzk2OTEzMzI3fQ.BR34QOZ_zQixzenq674OJNk1ZzGJdp1Xjnt6hhrVzk5hyCRFsVNWMu3z2QXaeFcEI1cQWE-7H5GqVpQnZ3HtQw"