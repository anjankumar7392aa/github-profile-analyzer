# GitHub Profile Analyzer API

This is a backend service that analyzes a GitHub user's profile using the GitHub public API and stores useful insights in a MySQL database.

## Features
- Fetch public profile data and repositories from GitHub using a username.
- Calculate insights: Total Stars across repositories and Most Used Programming Language.
- Store the analysis results in a MySQL database.
- Retrieve a list of all analyzed profiles.
- Retrieve the analysis data of a single profile.

## Tech Stack
- **Node.js** & **Express.js** for the backend server.
- **MySQL** (with `mysql2`) for the database.
- **Axios** for fetching data from the GitHub API.

## Prerequisites
- Node.js installed.
- MySQL server installed and running.

## Setup Instructions

1. **Clone the repository** (or download the source code).
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Database Setup**:
   - Create a MySQL database and the required table using the provided `schema.sql` file.
   - You can run the following command in your MySQL terminal/workbench:
     ```sql
     source /path/to/schema.sql;
     ```
4. **Environment Variables**:
   - Configure your `.env` file with your MySQL database credentials:
     ```env
     PORT=5000
     DB_HOST=localhost
     DB_USER=root
     DB_PASSWORD=your_password
     DB_NAME=github_analyzer
     ```
   - (Optional) Add `GITHUB_TOKEN=your_token_here` if you hit GitHub API rate limits.

5. **Start the server**:
   ```bash
   npm run dev
   # or
   node server.js
   ```

## API Endpoints

### 1. Analyze a GitHub Profile
- **Endpoint**: `POST /api/profiles/:username`
- **Description**: Fetches data from GitHub, calculates insights, and saves it to the database.
- **Example**: `POST /api/profiles/octocat`

### 2. Get All Analyzed Profiles
- **Endpoint**: `GET /api/profiles`
- **Description**: Returns a list of all profiles stored in the database.

### 3. Get Single Analyzed Profile
- **Endpoint**: `GET /api/profiles/:username`
- **Description**: Returns the stored data for a specific username.
- **Example**: `GET /api/profiles/octocat`

## Testing with Postman
A Postman collection (`Postman_Collection.json`) is included in the project root. You can import it into Postman to easily test the API endpoints.
