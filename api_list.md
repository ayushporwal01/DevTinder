# DevTinder APIs

## Auth Router
- POST /signup
- POST /login
- POST /logout

## Profile Router
- GET /profile/view
- PATCH /profile/edit
- PATCH /profile/password

## ConnectionRequest Router
- POST /request/send/:status/:userId
- POST /request/review/:status/:requestId

## User Router
- GET /user/requests/received
- GET /user/connections
- GET /user/feed - Gets you the profiles of other users on the platform
