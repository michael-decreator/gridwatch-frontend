
# GridWatch GH

## Overview

GridWatch GH is a community-driven electricity
monitoring and reporting platform designed to help
residents in Ghana stay informed about electricity
interruptions in their communities.

Users can report outages, low voltage and restored
electricity, confirm community reports and access
electrical safety information.

## Features

### Public Users
- View electricity status reports
- Search and filter community reports
- Access electrical safety information
- View platform statistics

### Registered Users
- Register and log in
- Submit, edit and remove reports
- Confirm community reports
- Manage personal profiles
- View personal activity statistics
- Bookmark safety tips

### Administrators
- View platform analytics
- Verify and moderate reports
- Remove and restore reports
- Suspend and reactivate user accounts
- Create and manage safety tips
- Review administrative audit logs

## Technology Stack

Frontend:
- React
- Vite
- Tailwind CSS
- React Router
- Axios
- Recharts
- Lucide React

Backend:
- Node.js
- Express.js
- JWT authentication
- bcrypt

Database:
- PostgreSQL

## System Architecture

GridWatch GH uses a three-tier architecture:

1. Presentation layer: React frontend
2. Application layer: Express.js REST API
3. Data layer: PostgreSQL database

## Installation

### Requirements

- Node.js
- npm
- PostgreSQL
- pgAdmin 4 or another PostgreSQL client

### Database Setup

1. Create a database named gridwatch_db.
2. Import gridwatch_schema.sql.
3. Configure the backend environment variables.

### Backend Setup

Navigate to the backend folder:

    cd gridwatch-backend

Install dependencies:

    npm install

Create a .env file using .env.example as a guide.
Configure your PostgreSQL credentials and JWT secret.

Start the backend:

    npm run dev

Backend URL:

    http://localhost:5000

### Frontend Setup

Open another terminal:

    cd gridwatch-frontend

Install dependencies:

    npm install

Start the frontend:

    npm run dev

Frontend URL:

    http://localhost:5173

### Production Build

    npm run build

To preview the frontend build locally:

    npm run preview

## Security

- Password hashing
- JWT authentication
- Role-based access control
- Protected API endpoints
- Parameterized SQL queries
- Account suspension enforcement
- Administrative audit logging
- Input validation
- Soft deletion

## Limitations

Electricity information is based on community reports.
The platform is not directly connected to official
electricity utility monitoring systems.

The accuracy of community reports is not guaranteed.

## Disclaimer

GridWatch GH is an independent community reporting
platform developed as an academic software project.
It is not an official electricity utility service.
