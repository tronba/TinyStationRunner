# VM Smoke Checklist

After starting the scaffold in the Linux VM, verify:

1. `GET /api/health` returns status `ok`
2. `/login` loads in the browser
3. login works with the placeholder admin account
4. `/admin` redirects to login when not authenticated
5. `/watch` loads without authentication
6. admin dashboard shows placeholder warning and heartbeat cards
7. logout returns the session to the login page

When real playout is added, extend this checklist with:
- local HLS manifest reachable
- watch page player starts
- admin preview player starts
- warning raised when playout process is down
- warning raised when live input is unavailable
