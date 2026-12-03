---
name: app-security-review
description: "Finds and ranks security weak spots in our own app. Use before releases and after login, data, sharing, or payment changes."
---

# App security review

## Check
1. Login, password reset, and account deletion
2. Whether one user can see another user's dog
3. Secrets in code or logs
4. Data protection in storage and travel
5. Input, files, links, and notifications
6. Outdated packages
7. Backups and recovery
8. Payment checks on the server

## Rules
Only test our app and test data. Do not attack other systems. Do not print secrets.

## Output
Finding, proof, harm, fix, and retest result. Use Critical, High, Medium, Low. Critical or High blocks release.
