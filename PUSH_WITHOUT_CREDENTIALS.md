# Push to GitHub Without Storing Credentials

## Overview

You can push to your personal GitHub using a Personal Access Token **without** setting your name/email in Git config. This keeps your credentials off the laptop.

## Method 1: Token in Remote URL (One-Time Setup) ⭐

This embeds the token in the remote URL so you don't need to enter it each time.

### Step 1: Add Remote with Token

Replace `YOUR_USERNAME` with your personal GitHub username and use your token:

```powershell
cd c:\Users\Mindera\Desktop\Travel-Scoreboard

# Add remote with token embedded (replace YOUR_USERNAME and YOUR_TOKEN)
git remote add personal https://YOUR_TOKEN@github.com/YOUR_USERNAME/Travel-Scoreboard.git
```

**Example:**
```powershell
git remote add personal https://YOUR_TOKEN@github.com/yourusername/Travel-Scoreboard.git
```

### Step 2: Push Without Setting User Config

You can push without setting `user.name` or `user.email`:

```powershell
# Add files
git add .

# Commit (GitHub will use the account associated with the token)
git commit -m "Initial commit: Travel Scoreboard"

# Push (no credentials needed - token is in URL)
git push -u personal main
```

**Note**: Commits will be attributed to the GitHub account that owns the token, even without setting user.name/user.email.

### Step 3: Update Remote URL (If Needed)

If you need to change the token later:

```powershell
git remote set-url personal https://NEW_TOKEN@github.com/YOUR_USERNAME/Travel-Scoreboard.git
```

---

## Method 2: Use Token When Prompted (More Secure)

This doesn't store the token in the remote URL.

### Step 1: Add Remote Without Token

```powershell
cd c:\Users\Mindera\Desktop\Travel-Scoreboard

# Add remote without token
git remote add personal https://github.com/YOUR_USERNAME/Travel-Scoreboard.git
```

### Step 2: Push and Enter Token

```powershell
git add .
git commit -m "Initial commit: Travel Scoreboard"
git push -u personal main
```

When prompted:
- **Username**: Your GitHub username
- **Password**: Paste your Personal Access Token (not your password!)

**Note**: Windows Credential Manager might save this. To prevent saving:
```powershell
git config --global credential.helper ""
```

---

## Method 3: Use Token via Environment Variable (Most Secure)

### Step 1: Set Token as Environment Variable

**PowerShell (Current Session Only):**
```powershell
$env:GIT_ASKPASS = "echo"
$env:GITHUB_TOKEN = "YOUR_TOKEN_HERE"
```

**Or create a script:**
```powershell
# Save this as push.ps1
$env:GITHUB_TOKEN = "YOUR_TOKEN_HERE"
git remote set-url personal https://$env:GITHUB_TOKEN@github.com/YOUR_USERNAME/Travel-Scoreboard.git
git push -u personal main
```

### Step 2: Use the Script

```powershell
.\push.ps1
```

---

## Important Security Notes

### ⚠️ Token Security

1. **Never commit tokens to Git!**
   - Tokens in files can be exposed if pushed
   - Add token files to `.gitignore`

2. **Token in Remote URL:**
   - Stored in `.git/config` (local file, not pushed)
   - Anyone with access to your laptop can see it
   - More convenient but less secure

3. **Best Practice:**
   - Use Method 2 (enter token when prompted)
   - Or use SSH keys instead (see GITHUB_SETUP.md)

### Add Token to .gitignore

If you create any files with tokens:

```powershell
# Add to .gitignore
echo "*.token" >> .gitignore
echo "push.ps1" >> .gitignore  # if it contains token
```

---

## Quick Commands

### Check Current Remotes
```powershell
git remote -v
```

### Remove Personal Remote (If Needed)
```powershell
git remote remove personal
```

### Update Remote URL with New Token
```powershell
git remote set-url personal https://NEW_TOKEN@github.com/YOUR_USERNAME/Travel-Scoreboard.git
```

### Push Without User Config
```powershell
# No need to set user.name or user.email
git add .
git commit -m "Your message"
git push personal main
```

---

## Troubleshooting

**Problem**: "Repository not found"
- **Solution**: Create the repository on GitHub.com first, then push

**Problem**: "Authentication failed"
- **Solution**: Check token is valid and has `repo` scope

**Problem**: "Permission denied"
- **Solution**: Make sure token has correct permissions

**Problem**: Commits show as "unknown" or wrong name
- **Solution**: This is normal when not setting user.name/user.email. GitHub will attribute to the token owner's account.

---

## Recommended Approach

For your use case (don't want credentials on laptop):

1. **Use Method 1** (token in URL) - Easiest, token stored locally but not in Git
2. **Or Method 2** (enter when prompted) - More secure, no token stored

Both methods work without setting `user.name` or `user.email`!
