# Travel Scoreboard - Local Development Guide

## Project Overview

Travel Scoreboard is a full-stack web application for tracking travel scores and managing user travel data. It features:

- **Frontend**: React 18 with TypeScript, Tailwind CSS, and shadcn/ui components
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: OTP-based authentication (email/WhatsApp)
- **Features**: User dashboard, admin panel, travel booking management, multilingual support (English, French, Arabic)

## Minimal Tools Required

To run this project locally, you need:

1. **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
2. **PostgreSQL** - Choose one:
   - **Option A**: Docker (recommended) - [Download Docker Desktop](https://www.docker.com/products/docker-desktop/)
   - **Option B**: Install PostgreSQL directly - [Download here](https://www.postgresql.org/download/)
3. **npm** (comes with Node.js) or **yarn**

## Step-by-Step Setup Guide

### Step 1: Install Node.js

1. Visit [nodejs.org](https://nodejs.org/)
2. Download the LTS version (v18 or higher)
3. Run the installer and follow the instructions
4. Verify installation by opening a terminal and running:
   ```bash
   node --version
   npm --version
   ```

### Step 2: Set Up PostgreSQL with Docker (Recommended)

**Option A: Using Docker Compose (Easiest)**

1. Install Docker Desktop from [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop/)
2. Start Docker Desktop and wait for it to be running
3. The project includes a `docker-compose.yml` file. Simply run:
   ```bash
   docker-compose up -d
   ```
   
   This will:
   - Create a PostgreSQL 16 container named `travel-scoreboard-db`
   - Set the password to `postgres` (default)
   - Create the database `travel_scoreboard`
   - Map port 5432 to your local machine
   - Persist data in a Docker volume

4. Verify the container is running:
   ```bash
   docker ps
   ```
   You should see the `travel-scoreboard-db` container listed.

**Option B: Using Docker Run Command**

1. Install Docker Desktop from [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop/)
2. Start Docker Desktop and wait for it to be running
3. Run PostgreSQL in a Docker container:
   ```bash
   docker run --name travel-scoreboard-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=travel_scoreboard -p 5432:5432 -d postgres:16
   ```
   
   This command:
   - Creates a container named `travel-scoreboard-db`
   - Sets the PostgreSQL password to `postgres` (change if needed)
   - Creates a database named `travel_scoreboard`
   - Maps port 5432 to your local machine
   - Uses PostgreSQL version 16

4. Verify the container is running:
   ```bash
   docker ps
   ```
   You should see the `travel-scoreboard-db` container listed.

**Option C: Install PostgreSQL Directly**

1. Visit [postgresql.org/download](https://www.postgresql.org/download/)
2. Download PostgreSQL for Windows
3. Run the installer:
   - Choose a password for the `postgres` user (remember this!)
   - Note the port (default is `5432`)
   - Complete the installation
4. Verify installation:
   ```bash
   psql --version
   ```

### Step 3: Verify Database Connection

**If using Docker:**
The database `travel_scoreboard` is automatically created. You can verify it's working:
```bash
docker exec -it travel-scoreboard-db psql -U postgres -d travel_scoreboard -c "\dt"
```

**If using direct PostgreSQL installation:**
1. Open **pgAdmin** (installed with PostgreSQL) or use the command line
2. Create a new database:
   - **Using pgAdmin**: Right-click "Databases" → Create → Database → Name it `travel_scoreboard`
   - **Using command line**:
     ```bash
     psql -U postgres
     CREATE DATABASE travel_scoreboard;
     \q
     ```

### Step 4: Navigate to the Project Directory

Open a terminal/command prompt and navigate to the project directory:
```bash
cd C:\Users\Mindera\Desktop\Travel-Scoreboard
```

(Or navigate to wherever you have the project located)

### Step 5: Install Dependencies

Open a terminal in the project root directory and run:
```bash
npm install
```

This will install all required packages (may take a few minutes).

### Step 6: Set Up Environment Variables

Create a `.env` file in the project root directory with the following variables:

**If using Docker:**
```env
# Database connection string (Docker - password is 'postgres' by default)
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/travel_scoreboard

# Session secret (generate a random string)
SESSION_SECRET=your-random-secret-key-here-change-this-in-production

# Optional: Port (defaults to 5000)
PORT=5000

# Optional: Node environment
NODE_ENV=development
```

**If using direct PostgreSQL installation:**
```env
# Database connection string
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/travel_scoreboard

# Session secret (generate a random string)
SESSION_SECRET=your-random-secret-key-here-change-this-in-production

# Optional: Port (defaults to 5000)
PORT=5000

# Optional: Node environment
NODE_ENV=development
```

**Important Notes:**
- **Docker users**: The default password is `postgres` (as set in the docker run command). If you changed it, update accordingly.
- **Direct installation users**: Replace `YOUR_PASSWORD` with the PostgreSQL password you set during installation
- Replace `your-random-secret-key-here-change-this-in-production` with a secure random string (you can generate one using: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
- If your PostgreSQL is on a different port, update the port number in `DATABASE_URL`

### Step 7: Set Up the Database Schema

Run the database migration to create all necessary tables:
```bash
npm run db:push
```

This will create the following tables:
- `users` - User accounts
- `sessions` - Session storage
- `otp_codes` - OTP verification codes
- `admin_activity_logs` - Admin activity tracking
- `app_settings` - Application settings
- `travel_bookings` - Travel booking records

### Step 7.5: Seed Admin User (Optional)

Create the default admin user:
```bash
npm run db:seed
```

This will create an admin user with:
- **Email**: supportadmin@confortvoyage.com
- **Phone**: +12345678990
- **First Name**: SupportAdmin
- **Admin privileges**: Enabled

**Note**: If the user already exists, running this command will update them to ensure they have admin privileges.

### Step 8: Run the Development Server

The project includes `cross-env` for cross-platform compatibility, so the same command works on Windows, Linux, and Mac:

```bash
npm run dev
```

This will:
- Start the Express backend server
- Start the Vite development server for the React frontend
- Enable hot module replacement for fast development

### Step 9: Access the Application

Once the server starts, you should see:
```
[express] serving on port 5000
```

Open your browser and navigate to:
```
http://localhost:5000
```

## Troubleshooting

### Issue: "DATABASE_URL must be set"
- **Solution**: Make sure your `.env` file exists in the project root and contains the `DATABASE_URL` variable.

### Issue: "Connection refused" or database connection errors

**If using Docker:**
- **Solution**: 
  - Verify Docker container is running: `docker ps` (should see `travel-scoreboard-db`)
  - If container is not running, start it: `docker start travel-scoreboard-db`
  - If container doesn't exist, recreate it using the command from Step 2
  - Verify the database name, username, password, and port in `DATABASE_URL`
  - Test connection: `docker exec -it travel-scoreboard-db psql -U postgres -d travel_scoreboard`

**If using direct PostgreSQL installation:**
- **Solution**: 
  - Verify PostgreSQL is running (check Windows Services)
  - Verify the database name, username, password, and port in `DATABASE_URL`
  - Test connection: `psql -U postgres -d travel_scoreboard`

### Issue: "NODE_ENV is not recognized" (Windows)
- **Solution**: The project includes `cross-env` which should handle this automatically. If you still see this error, make sure you ran `npm install` after cloning/downloading the project.

### Issue: Port 5000 is already in use
- **Solution**: Change the `PORT` in your `.env` file to a different port (e.g., `5001`).

### Issue: Module not found errors
- **Solution**: Run `npm install` again to ensure all dependencies are installed.

### Issue: Docker container stops unexpectedly
- **Solution**: 
  - Check container logs: `docker logs travel-scoreboard-db`
  - Make sure Docker Desktop has enough resources allocated
  - Restart the container: `docker restart travel-scoreboard-db`

## Docker Container Management

If you're using Docker for PostgreSQL, here are useful commands:

**If using Docker Compose:**
- **Start the container**: `docker-compose up -d`
- **Stop the container**: `docker-compose down`
- **View container logs**: `docker-compose logs -f postgres`
- **Restart the container**: `docker-compose restart postgres`
- **Remove container and volumes** (data will be lost): `docker-compose down -v`

**If using Docker Run:**
- **Start the container**: `docker start travel-scoreboard-db`
- **Stop the container**: `docker stop travel-scoreboard-db`
- **Restart the container**: `docker restart travel-scoreboard-db`
- **View container logs**: `docker logs travel-scoreboard-db`
- **Remove the container** (data will be lost): `docker rm -f travel-scoreboard-db`

**Access PostgreSQL shell** (works for both methods):
```bash
docker exec -it travel-scoreboard-db psql -U postgres -d travel_scoreboard
```

**Note**: The database data persists in Docker volumes. If you remove the container, you can recreate it and your data will still be there (unless you remove the volume with `-v` flag).

## Available Scripts

- `npm run dev` - Start development server (with hot reload)
- `npm run build` - Build for production
- `npm start` - Start production server (requires build first)
- `npm run check` - Type-check TypeScript code
- `npm run db:push` - Push database schema changes to PostgreSQL
- `npm run db:seed` - Seed the default admin user

## Project Structure

```
Travel-Scoreboard/
├── client/          # React frontend application
│   ├── src/         # Source code
│   └── public/      # Static assets
├── server/          # Express backend
│   ├── index.ts     # Server entry point
│   ├── routes.ts    # API routes
│   └── db.ts        # Database connection
├── shared/          # Shared code between client and server
│   ├── models/      # Database models
│   └── routes.ts    # API route definitions
└── package.json     # Dependencies and scripts
```

## Development Notes

- The application uses **Vite** for frontend development with hot module replacement
- In development mode, Vite serves the frontend with the Express backend
- OTP codes are logged to the console in development mode (check terminal output)
- The application supports email and WhatsApp authentication (OTP codes are printed to console in dev mode)

## Next Steps

1. Create your first admin user by directly inserting into the database or through the application
2. Explore the admin panel at `/admin` (requires admin privileges)
3. Test user registration and login flows
4. Customize app settings through the admin panel

## Additional Resources

- [Node.js Documentation](https://nodejs.org/docs/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Drizzle ORM Documentation](https://orm.drizzle.team/)
- [React Documentation](https://react.dev/)
