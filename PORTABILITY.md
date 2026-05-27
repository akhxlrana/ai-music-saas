# Project Portability & Setup Guide

This project consists of a Next.js frontend and a Python (Modal) backend. Follow these instructions to run this project on any new PC.

## Prerequisites
Before you start, ensure the new PC has the following installed:
1. [Node.js](https://nodejs.org/) (v18 or higher)
2. [Python](https://www.python.org/downloads/) (v3.10 or higher)
3. Git (optional, for version control)

## Setup Instructions

### Option 1: Automated Setup (Recommended for Windows)
We have included a `setup_and_run.bat` file for Windows users.
1. Extract the backup `.zip` folder.
2. Double-click `setup_and_run.bat`.
3. The script will automatically:
   - Install frontend dependencies (`npm install`).
   - Start the Next.js frontend server.

*Note: Since the backend uses Modal for cloud GPU execution, as long as your `.env` contains the correct Modal endpoints, the frontend will connect to it automatically. If you wish to modify backend code, see the manual steps below.*

### Option 2: Manual Setup

#### 1. Frontend Setup
1. Open a terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install the necessary dependencies:
   ```bash
   npm install
   ```
3. Sync the Prisma database schema (if not using the remote database):
   ```bash
   npx prisma generate
   npx prisma db push
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) in your browser.

#### 2. Backend Setup (Optional: Only if modifying AI code)
The backend is designed to run on [Modal](https://modal.com/) to utilize cloud GPUs for music generation.
1. Open a new terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On Mac/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Set up Modal (you will need a Modal account):
   ```bash
   modal setup
   ```
5. Deploy or serve the backend:
   ```bash
   modal serve main.py
   ```
6. *Important*: Once Modal deploys the backend, it will output endpoint URLs. You must update the `GENERATE_FROM_DESCRIPTION`, `GENERATE_FROM_DESCRIBED_LYRICS`, and `GENERATE_WITH_LYRICS` variables in your `frontend/.env.local` or root `.env` file with the new URLs.

## Environment Variables
The `.env` / `.env.local` files contain sensitive keys (Neon DB, AWS S3, Better Auth, Polar, Modal). Ensure these files are copied to the new PC. The backup script includes them by default. If you need a fresh setup, copy `.env.example` to `.env` and fill in your keys.
