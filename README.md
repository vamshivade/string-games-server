# Telegram String Games Backend

This is the backend for the Telegram String Games application ("Casino").

## 5-Day GitHub Push Schedule

We are following a "Feature Branch Workflow" to push this project to GitHub over 5 days.

### Day 1: Foundation & Data Layer

- **Ref**: `feature/day1-foundation`
- **Focus**: Initial project setup, configuration, and database models.
- **Modules**:
  - `package.json` / `package-lock.json`
  - `.env` (template/example)
  - `.gitignore`
  - `README.md`
  - `models/` (All Mongoose models)

### Day 2: Core Business Logic

- **Ref**: `feature/day2-logic`
- **Focus**: Controllers and Validation logic.
- **Modules**:
  - `controllers/`
  - `validations/`

### Day 3: API & Connectivity

- **Ref**: `feature/day3-api`
- **Focus**: Express Routes and Middleware.
- **Modules**:
  - `routes/`
  - `middleware/`

### Day 4: Real-Time & Bot Features

- **Ref**: `feature/day4-realtime`
- **Focus**: Socket.io integration and Telegram Bot logic.
- **Modules**:
  - `socket.js`
  - `bot.js`
  - `utils/`

### Day 5: Server Entry & Polish

- **Ref**: `feature/day5-server`
- **Focus**: Server entry points, background jobs, and final integration.
- **Modules**:
  - `server.js`
  - `server2.js`
  - `app.js`
  - `jobs/`

## Day 1: Step-by-Step Commands

### 1. Initialize & Setup (Run once)

```bash
git init
git branch -M main
# Replace with your actual repo URL
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
```

### 2. Day 1 Workflow

```bash
# Create feature branch
git checkout -b feature/day1-foundation

# Add Foundation Files (Config + Models)
git add .gitignore README.md package.json models/

# Commit
git commit -m "feat: Day 1 Foundation - Setup and Models"

# Push Feature Branch
git push -u origin feature/day1-foundation

# Merge into Main
git checkout main
git merge feature/day1-foundation

# Push Main
git push -u origin main

# Cleanup
git branch -d feature/day1-foundation
```

### 3. Day 2 Workflow (Core Logic)

```bash
# Create feature branch
git checkout -b feature/day2-logic

# Add Controllers and Validations
git add controllers/ validations/

# Commit
git commit -m "feat: Day 2 Logic - Controllers and Validations"

# Push Feature Branch
git push -u origin feature/day2-logic

# Merge into Main
git checkout main
git merge feature/day2-logic

# Push Main
git push -u origin main

# Cleanup
git branch -d feature/day2-logic
```

### 4. Day 3 Workflow (API)

```bash
# Create feature branch
git checkout -b feature/day3-api

# Add Routes and Middleware
git add routes/ middleware/

# Commit
git commit -m "feat: Day 3 API - Routes and Middleware"

# Push Feature Branch
git push -u origin feature/day3-api

# Merge into Main
git checkout main
git merge feature/day3-api

# Push Main
git push -u origin main

# Cleanup
git branch -d feature/day3-api
```

### 5. Day 4 Workflow (Real-Time)

```bash
# Create feature branch
git checkout -b feature/day4-realtime

# Add Socket, Bot, and Utils
git add socket.js bot.js utils/

# Commit
git commit -m "feat: Day 4 Realtime - Socket and Bot"

# Push Feature Branch
git push -u origin feature/day4-realtime

# Merge into Main
git checkout main
git merge feature/day4-realtime

# Push Main
git push -u origin main

# Cleanup
git branch -d feature/day4-realtime
```

### 6. Day 5 Workflow (Server)

```bash
# Create feature branch
git checkout -b feature/day5-server

# Add Server Entry Points and Jobs
git add server.js server2.js app.js jobs/

# Commit
git commit -m "feat: Day 5 Server - Entry Points and Jobs"

# Push Feature Branch
git push -u origin feature/day5-server

# Merge into Main
git checkout main
git merge feature/day5-server

# Push Main
git push -u origin main

# Cleanup
git branch -d feature/day5-server
```
