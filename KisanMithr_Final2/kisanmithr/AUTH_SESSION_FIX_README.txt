KISAN MITHR - TAB-ISOLATED LOGIN FIX

What changed:
- Authentication token and logged-in user are now stored in sessionStorage, not localStorage.
- sessionStorage is isolated per browser tab, so logging in as Admin in one tab does not change the Farmer session in another tab.
- Logout clears only the current tab's authentication data.
- Dashboard role visibility and the Admin page role check now read the current tab's session.
- The shared API helper sends the current tab's token with requests.
- Existing backend Admin endpoints still verify the JWT and enforce the Admin role. Hiding the Admin link alone is not the security boundary.
- Language preference remains in localStorage because it is a shared preference, not an identity or permission.

How to apply:
1. Stop the Node server.
2. Extract this ZIP into your project location and merge/replace the files in the kisanmithr folder.
3. Keep your existing .env file unchanged. It is intentionally not included in this ZIP because it may contain credentials.
4. Run npm.cmd install only if dependencies are missing.
5. Run npm.cmd start.

How to test:
1. Open http://localhost:3000 in Tab 1 and log in with a Farmer account.
2. Open http://localhost:3000 in a separate Tab 2 and log in with the Admin credentials.
3. Tab 1 should remain Farmer and must not show the Admin Panel.
4. Tab 2 should show the Admin Panel and allow scheme management.
5. Log out in Tab 2. Tab 1 should remain logged in as Farmer.
6. Try opening /admin.html directly in the Farmer tab. It should redirect to the login page.
7. A Farmer API request to POST/PUT/DELETE /api/admin/schemes must be rejected by the server with 403.

Note:
- Use two separate tabs and log in independently in each. If you duplicate a tab, the browser may initially copy its sessionStorage into the new tab; logging in there replaces only that new tab's session.
