# Setting Up Personal GitHub for This Repository

## Overview

This guide will help you configure this repository to use your **personal GitHub account** while keeping your company GitHub credentials for other repositories.

## Method 1: Using SSH Key (Recommended) ⭐

This is the cleanest way to use multiple GitHub accounts on the same machine.

### Step 1: Generate SSH Key for Personal GitHub

1. Open PowerShell or Git Bash
2. Generate a new SSH key (replace with your personal email):
   ```bash
   ssh-keygen -t ed25519 -C "your-personal-email@example.com" -f ~/.ssh/id_ed25519_personal
   ```
3. When prompted for passphrase, press Enter (or set one if you prefer)
4. This creates two files:
   - `~/.ssh/id_ed25519_personal` (private key)
   - `~/.ssh/id_ed25519_personal.pub` (public key)

### Step 2: Add SSH Key to GitHub

1. Copy your public key:
   ```bash
   cat ~/.ssh/id_ed25519_personal.pub
   ```
   Or on Windows:
   ```powershell
   Get-Content ~/.ssh/id_ed25519_personal.pub
   ```

2. Go to GitHub.com → Sign in with your **personal account**
3. Click your profile → **Settings** → **SSH and GPG keys**
4. Click **"New SSH key"**
5. Give it a title (e.g., "Personal Laptop")
6. Paste the public key
7. Click **"Add SSH key"**

### Step 3: Configure SSH for Multiple Accounts

1. Create/edit SSH config file:
   ```bash
   notepad ~/.ssh/config
   ```
   Or:
   ```powershell
   code ~/.ssh/config
   ```

2. Add this configuration:
   ```
   # Company GitHub
   Host github.com-company
       HostName github.com
       User git
       IdentityFile ~/.ssh/id_rsa
       IdentitiesOnly yes

   # Personal GitHub
   Host github.com-personal
       HostName github.com
       User git
       IdentityFile ~/.ssh/id_ed25519_personal
       IdentitiesOnly yes
   ```

3. Save the file

### Step 4: Configure This Repository for Personal GitHub

1. Navigate to your project:
   ```powershell
   cd c:\Users\Mindera\Desktop\Travel-Scoreboard
   ```

2. Set local Git config for this repo only:
   ```bash
   git config user.name "Your Personal Name"
   git config user.email "your-personal-email@example.com"
   ```

3. Add your personal GitHub as remote:
   ```bash
   git remote add personal github.com-personal:YOUR_USERNAME/Travel-Scoreboard.git
   ```
   Replace `YOUR_USERNAME` with your personal GitHub username.

4. Test the connection:
   ```bash
   ssh -T github.com-personal
   ```
   You should see: "Hi YOUR_USERNAME! You've successfully authenticated..."

### Step 5: Push to Personal GitHub

1. First, create the repository on GitHub.com (personal account):
   - Go to github.com → Click "+" → "New repository"
   - Name it: `Travel-Scoreboard`
   - Don't initialize with README (we already have code)
   - Click "Create repository"

2. Add, commit, and push:
   ```bash
   git add .
   git commit -m "Initial commit: Travel Scoreboard app"
   git push -u personal main
   ```

---

## Method 2: Using Personal Access Token (Simpler, but less secure)

If you prefer not to use SSH keys, you can use a Personal Access Token.

### Step 1: Create Personal Access Token

1. Go to GitHub.com → Sign in with your **personal account**
2. Click your profile → **Settings** → **Developer settings** → **Personal access tokens** → **Tokens (classic)**
3. Click **"Generate new token (classic)"**
4. Give it a name: "Travel Scoreboard"
5. Select scopes: Check **"repo"** (full control of private repositories)
6. Click **"Generate token"**
7. **Copy the token immediately** (you won't see it again!)

### Step 2: Configure This Repository

1. Set local Git config:
   ```bash
   cd c:\Users\Mindera\Desktop\Travel-Scoreboard
   git config user.name "Your Personal Name"
   git config user.email "your-personal-email@example.com"
   ```

2. Add personal GitHub remote:
   ```bash
   git remote add personal https://github.com/YOUR_USERNAME/Travel-Scoreboard.git
   ```
   Replace `YOUR_USERNAME` with your personal GitHub username.

### Step 3: Push Using Token

1. Create repository on GitHub.com (if not already created)

2. Push (Git will prompt for credentials):
   ```bash
   git add .
   git commit -m "Initial commit: Travel Scoreboard app"
   git push -u personal main
   ```

3. When prompted:
   - **Username**: Your personal GitHub username
   - **Password**: Paste your Personal Access Token (not your password!)

---

## Method 3: Using Git Credential Manager (Windows)

Windows Git Credential Manager can handle multiple accounts.

### Step 1: Configure Repository

1. Set local config:
   ```bash
   cd c:\Users\Mindera\Desktop\Travel-Scoreboard
   git config user.name "Your Personal Name"
   git config user.email "your-personal-email@example.com"
   ```

2. Configure credential helper for this repo:
   ```bash
   git config credential.https://github.com.useHttpPath true
   ```

3. Add remote:
   ```bash
   git remote add personal https://github.com/YOUR_USERNAME/Travel-Scoreboard.git
   ```

### Step 2: Push

1. When you push, Windows Credential Manager will prompt you
2. Enter your **personal** GitHub credentials
3. It will save them separately from your company account

---

## Quick Commands Reference

### Check Current Configuration
```bash
git config --list --local
git remote -v
```

### Switch Between Remotes
```bash
# Push to personal
git push personal main

# Push to company (if you have one)
git push origin main
```

### Update Remote URL
```bash
git remote set-url personal https://github.com/YOUR_USERNAME/Travel-Scoreboard.git
```

---

## Troubleshooting

**Problem**: "Permission denied" when pushing
- **Solution**: Make sure you're using the correct credentials/SSH key for your personal account

**Problem**: "Repository not found"
- **Solution**: Create the repository on GitHub.com first, then push

**Problem**: Wrong account being used
- **Solution**: Check `git config user.email` and `git config user.name` in this repo

**Problem**: SSH key not working
- **Solution**: Test with `ssh -T github.com-personal` and verify key is added to GitHub

---

## Recommended: Method 1 (SSH)

SSH keys are the most secure and convenient for multiple accounts. Once set up, you won't need to enter credentials every time.
